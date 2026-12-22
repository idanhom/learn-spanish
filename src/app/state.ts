/**
 * App-wide state as signals: the store, the card projection, the event log in memory, loaded units and the lexicon
 * index, the storage-full state (ARC-05) and the restore payload kept in memory (ARC-11). The clock is an
 * OffsetClock so the debug hook can move time (verify-browser step 6).
 */
import { signal } from '@preact/signals';
import { content } from '../content';
import type { LexiconIndex, Unit } from '../content';
import { OffsetClock } from '../core/clock';
import { PREVIEW_DB_NAME } from '../config';
import { wipeAll } from '../store/admin';
import { CardProjection, EventStore, type AppendResult, type AppEvent, type EventInput, type QuotaState } from '../store';
import { isNewPreview, markPreviewStarted, preview } from './preview';

export const clock = new OffsetClock();
export const store = signal<EventStore | null>(null);
export const projection = signal<CardProjection | null>(null);
/** Every event, stored and pending, in log order; appended to as the app writes. */
export const events = signal<readonly AppEvent[]>([]);
export const quota = signal<QuotaState | null>(null);
export const startError = signal<boolean>(false);
/** Units with a file, in course order; null until loaded. */
export const units = signal<readonly Unit[] | null>(null);
/** Lexicon index over every unit; null until loaded (typo tolerance is off until then). */
export const lexicon = signal<LexiconIndex | null>(null);
/** A `#restore=` payload read before the first render; never written anywhere (ARC-11). */
export const restorePayload = signal<string | null>(null);

/** Append one event; the caller awaits it before the next item renders (ARC-06). */
export async function append(input: EventInput): Promise<AppendResult | null> {
  return (await appendAll([input]))[0] ?? null;
}

/** Append events that belong together: they are saved in one transaction, or not at all. */
export async function appendAll(inputs: readonly EventInput[]): Promise<AppendResult[]> {
  const s = store.value;
  if (!s) return [];
  const rs = await s.appendAll(inputs);
  events.value = [...events.value, ...rs.map((r) => r.event)];
  return rs;
}

/** Retry events kept in memory after a storage-full failure. */
export async function retrySaving(): Promise<void> {
  const s = store.value;
  if (s && (await s.retryPending())) quota.value = null;
}

/**
 * Clear the preview's database (S51): its log and any recordings. Cleared and not deleted, because deleting waits for
 * every other tab that has it open. Skipped when the browser can tell that there is none.
 */
export async function clearPreview(): Promise<void> {
  const known = await globalThis.indexedDB?.databases?.().catch(() => undefined);
  if (known && !known.some((d) => d.name === PREVIEW_DB_NAME)) return;
  const s = await EventStore.open({ clock, name: PREVIEW_DB_NAME });
  await wipeAll(s);
  s.close();
}

export async function openStore(): Promise<void> {
  try {
    if (preview.value && isNewPreview()) {
      await clearPreview();
      markPreviewStarted();
    }
    const s = await EventStore.open(preview.value ? { clock, name: PREVIEW_DB_NAME } : { clock });
    s.onQuota((q) => {
      quota.value = q;
    });
    const p = await CardProjection.start(s);
    events.value = await s.all();
    store.value = s;
    projection.value = p;
    // Nothing done in a preview is kept once it is over; also when the tab was just closed.
    if (!preview.value) void clearPreview().catch(() => undefined);
  } catch {
    startError.value = true;
  }
}

/** Load every unit and the lexicon index, after first paint. */
export async function loadContent(): Promise<void> {
  const all = await content.loadAll();
  units.value = content.available().flatMap((id) => {
    const u = all.get(id);
    return u ? [u] : [];
  });
  lexicon.value = await content.lexicon();
}

export const unitById = (id: string | undefined): Unit | undefined => (id ? units.value?.find((u) => u.id === id) : undefined);
