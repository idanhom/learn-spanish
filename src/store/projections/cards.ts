/**
 * Card-state projection cache (ARC-06). The in-memory scheduler state is folded from the log at start and then
 * one committed event at a time; the `cards` store and the projection marker are written afterwards, in their
 * own transaction. At start a stale marker (other version, event count or last id) triggers a full rewrite.
 * The cache is derived: a failed cache write leaves the marker stale, so the next start rebuilds it.
 */
import { applyEvent, rebuild, type SchedulerState } from '../../scheduler/replay';
import type { Card } from '../../scheduler/fsrs';
import { errorCardId } from '../../scheduler/cards';
import type { ProjectionMarker } from '../db';
import type { AppEvent } from '../events';
import type { EventStore } from '../writer';

/** Bump when the fold changes, so every cache is rebuilt once. */
export const CARDS_PROJECTION_VERSION = 1;

export class CardProjection {
  private writes: Promise<void> = Promise.resolve();
  private unsubscribe: () => void = () => undefined;
  private count = 0;
  private lastId: string | null = null;

  private constructor(
    private readonly store: EventStore,
    private current: SchedulerState,
    readonly rebuiltOnStart: boolean,
  ) {}

  static async start(store: EventStore): Promise<CardProjection> {
    const events = await store.all();
    const marker = await store.getMeta('projection');
    const last = events[events.length - 1];
    const fresh =
      marker !== undefined && marker.version === CARDS_PROJECTION_VERSION && marker.count === events.length &&
      marker.lastId === (last?.id ?? null);
    const p = new CardProjection(store, rebuild(events), !fresh);
    p.count = events.length;
    p.lastId = last?.id ?? null;
    if (!fresh) p.enqueue(() => p.writeAll());
    p.unsubscribe = store.onCommit((e) => p.ingest(e));
    return p;
  }

  get state(): SchedulerState {
    return this.current;
  }

  card(id: string): Card | undefined {
    return this.current.cards.get(id);
  }

  /** Full rebuild from the log, for imports and merges that add older events. */
  async rebuildAll(): Promise<void> {
    const events = await this.store.all();
    this.current = rebuild(events);
    this.count = events.length;
    this.lastId = events[events.length - 1]?.id ?? null;
    this.enqueue(() => this.writeAll());
    await this.idle();
  }

  /** Resolves once queued cache writes have finished. */
  idle(): Promise<void> {
    return this.writes;
  }

  stop(): void {
    this.unsubscribe();
  }

  private ingest(e: AppEvent): void {
    this.count += 1;
    this.lastId = e.id;
    if (applyEvent(this.current, e) === 'rebuild') {
      void this.rebuildAll();
      return;
    }
    const touched = new Set<string>();
    if (e.type === 'review') e.cards.forEach((c) => touched.add(c));
    if (e.type === 'override') (this.current.reviewCards.get(e.review) ?? []).forEach((c) => touched.add(c));
    if (e.type === 'error') touched.add(errorCardId(e.id));
    if (e.type === 'error_delete') touched.add(errorCardId(e.error));
    const marker = this.marker();
    this.enqueue(() => this.writeSome(touched, marker));
  }

  private marker(): ProjectionMarker {
    return { version: CARDS_PROJECTION_VERSION, count: this.count, lastId: this.lastId };
  }

  /** After a failed write the cache may lack cards, so the next job rewrites everything. */
  private failed = false;

  private enqueue(job: () => Promise<void>): void {
    this.writes = this.writes
      .then(() => (this.failed ? this.writeAll() : job()))
      .then(() => {
        this.failed = false;
      })
      .catch(() => {
        this.failed = true;
      });
  }

  private async writeAll(): Promise<void> {
    const marker = this.marker();
    const tx = this.store.db.transaction(['cards', 'meta'], 'readwrite');
    await tx.objectStore('cards').clear();
    for (const [id, card] of this.current.cards) await tx.objectStore('cards').put({ id, card: { ...card } });
    await tx.objectStore('meta').put(marker, 'projection');
    await tx.done;
  }

  private async writeSome(ids: ReadonlySet<string>, marker: ProjectionMarker): Promise<void> {
    const tx = this.store.db.transaction(['cards', 'meta'], 'readwrite');
    for (const id of ids) {
      const card = this.current.cards.get(id);
      if (card) await tx.objectStore('cards').put({ id, card: { ...card } });
      else await tx.objectStore('cards').delete(id);
    }
    await tx.objectStore('meta').put(marker, 'projection');
    await tx.done;
  }
}

/** The cached card states as stored. */
export async function readCardCache(store: EventStore): Promise<Map<string, Card>> {
  const rows = await store.db.getAll('cards');
  return new Map(rows.map((r) => [r.id, r.card]));
}
