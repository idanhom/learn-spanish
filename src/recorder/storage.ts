/**
 * Recordings on the device (SPE-17): the `recordings` store of IndexedDB, outside the event log. Nothing here sends
 * audio anywhere; a recording leaves the device only inside a backup file the learner makes with "Include
 * recordings and personal notes" ticked. Expired recordings (30 days, unpinned) are deleted at start.
 */
import { signal } from '@preact/signals';
import { fromBase64Url, toBase64Url, type BackupRecording } from '../backup/payload';
import { isQuotaError, type Recording } from '../store/db';
import type { EventStore } from '../store/writer';
import { expiredIds } from './retention';

/** Bumped on every change, so lists re-read the store. */
export const recordingsVersion = signal(0);
const bump = () => {
  recordingsVersion.value += 1;
};

export async function listRecordings(store: EventStore): Promise<Recording[]> {
  return store.db.getAll('recordings');
}

export async function getRecording(store: EventStore, id: string): Promise<Recording | undefined> {
  return store.db.get('recordings', id);
}

/** False when storage is full: the attempt still counts, unrecorded. */
export async function saveRecording(store: EventStore, rec: Recording): Promise<boolean> {
  try {
    await store.db.put('recordings', rec);
    bump();
    return true;
  } catch (e) {
    if (isQuotaError(e)) return false;
    throw e;
  }
}

export async function deleteRecording(store: EventStore, id: string): Promise<void> {
  await store.db.delete('recordings', id);
  bump();
}

export async function setPinned(store: EventStore, id: string, pinned: boolean): Promise<void> {
  const r = await getRecording(store, id);
  if (!r) return;
  const next: Recording = { ...r, pinned };
  if (!pinned) delete next.pin;
  await store.db.put('recordings', next);
  bump();
}

/** Delete recordings older than 30 days that are not pinned. Returns how many went. */
export async function pruneRecordings(store: EventStore, now: number): Promise<number> {
  const ids = expiredIds(await listRecordings(store), now);
  for (const id of ids) await store.db.delete('recordings', id);
  if (ids.length) bump();
  return ids.length;
}

const META = ['item', 'task', 'pin', 'durMs', 'voicedDb'] as const;

export async function toBackupRecordings(recs: readonly Recording[]): Promise<BackupRecording[]> {
  const out: BackupRecording[] = [];
  for (const r of recs) {
    const b: BackupRecording = { id: r.id, created: r.created, pinned: r.pinned, mime: r.mime, data: toBase64Url(new Uint8Array(await r.blob.arrayBuffer())) };
    for (const k of META) if (r[k] !== undefined) (b as unknown as Record<string, unknown>)[k] = r[k];
    out.push(b);
  }
  return out;
}

export function fromBackupRecording(b: BackupRecording): Recording {
  const r: Recording = { id: b.id, created: b.created, pinned: b.pinned, mime: b.mime, blob: new Blob([fromBase64Url(b.data)], { type: b.mime }) };
  for (const k of META) if (b[k] !== undefined) (r as unknown as Record<string, unknown>)[k] = b[k];
  return r;
}

/** Write imported recordings; an id already on the device keeps its stored copy. */
export async function importRecordings(store: EventStore, recs: readonly BackupRecording[]): Promise<number> {
  let n = 0;
  for (const b of recs) {
    if (await getRecording(store, b.id)) continue;
    if (await saveRecording(store, fromBackupRecording(b))) n += 1;
  }
  return n;
}
