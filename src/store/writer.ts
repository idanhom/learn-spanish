/**
 * The event writer (ARC-06, ARC-05). `append` stamps id, ts, day, dev, seq, app and schema and commits the event
 * in its own readwrite transaction; the caller awaits it before the next item renders. `ts` never goes back:
 * `ts = max(clock.now(), lastTs + 1)`, so a clock jump never reorders the log. A storage-full failure keeps the
 * event in memory, tells the quota listeners (the shell shows a message with an export button) and retries.
 */
import { EVENT_SCHEMA } from '../config';
import { systemClock, type Clock } from '../core/clock';
import { schedulingDay } from '../core/day';
import { newId } from '../core/ids';
import { isQuotaError, openLearnDb, type ClockMeta, type Db, type MetaValues } from './db';
import { sortEvents, type AppEvent, type EventInput } from './events';
import { migrate } from './migrations';

export interface StoreOptions {
  /** Database name; tests use a fresh one each. Default `learn-spanish-data`. */
  name?: string;
  clock?: Clock;
  /** App version stamped on events. Default `__APP_VERSION__` when defined. */
  app?: string;
  /** Test hook run inside each write before it commits; a throw aborts that write. */
  beforeCommit?: (e: AppEvent) => void;
}

export type AppendResult = { event: AppEvent; saved: true } | { event: AppEvent; saved: false; reason: 'quota' };
export interface QuotaState {
  pending: number;
  error: unknown;
}

const appVersion = (): string => (typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0');

export class EventStore {
  /** Batches not saved yet; the events of one batch commit together */
  private pendingQueue: AppEvent[][] = [];
  private lastSeq: number;
  private lastTs: number;
  private chain: Promise<unknown> = Promise.resolve();
  private readonly quotaListeners = new Set<(s: QuotaState) => void>();
  private readonly commitListeners = new Set<(e: AppEvent) => void>();
  private readonly clock: Clock;
  readonly app: string;

  private constructor(
    readonly db: Db,
    readonly device: string,
    clockMeta: ClockMeta,
    private readonly opts: StoreOptions,
  ) {
    this.lastSeq = clockMeta.lastSeq;
    this.lastTs = clockMeta.lastTs;
    this.clock = opts.clock ?? systemClock;
    this.app = opts.app ?? appVersion();
  }

  static async open(opts: StoreOptions = {}): Promise<EventStore> {
    const db = await openLearnDb(opts.name);
    let device = (await db.get('meta', 'device')) as string | undefined;
    if (!device) {
      device = newId();
      try {
        await db.put('meta', device, 'device');
      } catch (e) {
        if (!isQuotaError(e)) throw e; // keep the id in memory; it is written with the next meta update
      }
    }
    const clockMeta = ((await db.get('meta', 'clock')) as ClockMeta | undefined) ?? { lastSeq: 0, lastTs: 0 };
    return new EventStore(db, device, clockMeta, opts);
  }

  /** Stamp and commit one event. Appends run one at a time, in call order. */
  async append(input: EventInput): Promise<AppendResult> {
    return (await this.appendAll([input]))[0] as AppendResult;
  }

  /** Stamp several events and commit them in one transaction: all of them are saved, or none (a skipped unit, S45). */
  appendAll(inputs: readonly EventInput[]): Promise<AppendResult[]> {
    const run = async (): Promise<AppendResult[]> => {
      const batch = inputs.map((input) => {
        const ts = Math.max(this.clock.now(), this.lastTs + 1);
        this.lastTs = ts;
        this.lastSeq += 1;
        return {
          ...input, id: newId(), ts, day: schedulingDay(ts), dev: this.device, seq: this.lastSeq, app: this.app, schema: EVENT_SCHEMA,
        } as AppEvent;
      });
      if (!batch.length) return [];
      this.pendingQueue.push(batch);
      const ok = await this.flush();
      return batch.map((event) => (ok ? { event, saved: true } : { event, saved: false, reason: 'quota' }));
    };
    const p = this.chain.then(run);
    this.chain = p.catch(() => undefined);
    return p;
  }

  /** Retry events kept in memory after a storage-full failure. True when nothing is left pending. */
  retryPending(): Promise<boolean> {
    const p = this.chain.then(() => this.flush());
    this.chain = p.catch(() => undefined);
    return p;
  }

  /** Events not yet saved, in log order. */
  pending(): readonly AppEvent[] {
    return this.pendingQueue.flat();
  }

  private async flush(): Promise<boolean> {
    while (this.pendingQueue.length) {
      const batch = this.pendingQueue[0] as AppEvent[];
      try {
        await this.write(batch);
      } catch (err) {
        if (!isQuotaError(err)) {
          this.pendingQueue.shift();
          throw err;
        }
        for (const fn of this.quotaListeners) fn({ pending: this.pending().length, error: err });
        return false;
      }
      this.pendingQueue.shift();
      for (const e of batch) for (const fn of this.commitListeners) fn(e);
    }
    return true;
  }

  private async write(batch: readonly AppEvent[]): Promise<void> {
    const tx = this.db.transaction(['events', 'meta'], 'readwrite');
    try {
      for (const e of batch) {
        this.opts.beforeCommit?.(e);
        await tx.objectStore('events').add(e);
      }
      await tx.objectStore('meta').put({ lastSeq: this.lastSeq, lastTs: this.lastTs }, 'clock');
      await tx.objectStore('meta').put(this.device, 'device');
      await tx.done;
    } catch (err) {
      try {
        tx.abort();
      } catch {
        // already finished or aborted
      }
      await tx.done.catch(() => undefined);
      throw err;
    }
  }

  /** Every event, stored and pending, migrated and in log order `(ts, dev, seq)`. */
  async all(): Promise<AppEvent[]> {
    const stored = (await this.db.getAll('events')).map(migrate);
    return sortEvents([...stored, ...this.pending()]);
  }

  async count(): Promise<number> {
    return this.db.count('events');
  }

  /**
   * Replace the whole log in one transaction (import, undo; ARC-12). Pending events are kept and written after.
   * `ts` stays monotonic: later appends start after the newest imported event. The caller rebuilds projections.
   */
  replaceAll(events: readonly AppEvent[]): Promise<void> {
    const run = async () => {
      for (const e of events) this.lastTs = Math.max(this.lastTs, e.ts);
      for (const e of events) if (e.dev === this.device) this.lastSeq = Math.max(this.lastSeq, e.seq);
      const tx = this.db.transaction(['events', 'meta'], 'readwrite');
      await tx.objectStore('events').clear();
      for (const e of events) await tx.objectStore('events').put(e);
      await tx.objectStore('meta').put({ lastSeq: this.lastSeq, lastTs: this.lastTs }, 'clock');
      await tx.done;
    };
    const p = this.chain.then(run);
    this.chain = p.catch(() => undefined);
    return p;
  }

  async getMeta<K extends keyof MetaValues>(key: K): Promise<MetaValues[K] | undefined> {
    return (await this.db.get('meta', key)) as MetaValues[K] | undefined;
  }

  /** Write a meta value; a storage-full failure is reported to the quota listeners and returns false. */
  async putMeta<K extends keyof MetaValues>(key: K, value: MetaValues[K]): Promise<boolean> {
    try {
      await this.db.put('meta', value, key);
      return true;
    } catch (e) {
      if (!isQuotaError(e)) throw e;
      for (const fn of this.quotaListeners) fn({ pending: this.pending().length, error: e });
      return false;
    }
  }

  /** Listen for storage-full failures. Returns an unsubscribe function. */
  onQuota(fn: (s: QuotaState) => void): () => void {
    this.quotaListeners.add(fn);
    return () => this.quotaListeners.delete(fn);
  }

  /** Listen for committed events (projection caches update after, in their own transaction). */
  onCommit(fn: (e: AppEvent) => void): () => void {
    this.commitListeners.add(fn);
    return () => this.commitListeners.delete(fn);
  }

  close(): void {
    this.db.close();
  }
}
