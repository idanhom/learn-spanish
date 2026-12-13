/**
 * Whole-store operations for backup and settings: pre-import snapshots kept 7 days as a one-tap undo (ARC-12), and
 * "Delete all data", which clears every store of `learn-spanish-data`. Nothing here runs on its own; each call
 * follows a learner's tap.
 */
import type { Snapshot } from './db';
import type { EventStore } from './writer';

export async function putSnapshot(store: EventStore, s: Snapshot): Promise<void> {
  await store.db.put('snapshots', s);
}

/** The newest snapshot still inside its 7 days, or undefined. */
export async function latestSnapshot(store: EventStore, now: number): Promise<Snapshot | undefined> {
  const all = await store.db.getAll('snapshots');
  return all.filter((s) => now < s.expires).sort((a, b) => b.created - a.created)[0];
}

export async function deleteSnapshot(store: EventStore, id: string): Promise<void> {
  await store.db.delete('snapshots', id);
}

/** Drop snapshots past their 7 days. */
export async function pruneSnapshots(store: EventStore, now: number): Promise<number> {
  const old = (await store.db.getAll('snapshots')).filter((s) => now >= s.expires);
  for (const s of old) await store.db.delete('snapshots', s.id);
  return old.length;
}

/** Clear every store: events, card cache, meta, recordings and snapshots. The page reloads after. */
export async function wipeAll(store: EventStore): Promise<void> {
  const tx = store.db.transaction(['events', 'cards', 'meta', 'recordings', 'snapshots'], 'readwrite');
  await Promise.all([
    tx.objectStore('events').clear(), tx.objectStore('cards').clear(), tx.objectStore('meta').clear(),
    tx.objectStore('recordings').clear(), tx.objectStore('snapshots').clear(),
  ]);
  await tx.done;
}
