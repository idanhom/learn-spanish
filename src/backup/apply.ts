/**
 * Writing an import (ARC-12) and its undo to the store. The pure plan comes from import.ts: merge is the union of
 * events by id, replace takes the backup's log; the pre-import log goes to `snapshots` first, as a one-tap undo for
 * 7 days. Then the log is replaced in one transaction, recordings are added, and the card projection replays the
 * whole log (a full ts-fsrs replay, so merged reviews from another device land in order).
 */
import { importRecordings } from '../recorder/storage';
import { deleteSnapshot, latestSnapshot, putSnapshot } from '../store/admin';
import type { AppEvent } from '../store/events';
import type { CardProjection } from '../store/projections/cards';
import type { EventStore } from '../store/writer';
import { planImport, undoImport, type ImportMode } from './import';
import { encodeBackup, selectForBackup, type BackupData, type BackupRecording } from './payload';

export interface Applied {
  events: AppEvent[];
  added: number;
  recordings: number;
}

export async function applyImport(
  store: EventStore, projection: CardProjection | null, data: BackupData, mode: ImportMode, now: number,
): Promise<Applied> {
  const current = await store.all();
  const p = planImport(current, data, mode, now);
  await putSnapshot(store, p.snapshot);
  await store.replaceAll(p.events);
  const recordings = await importRecordings(store, data.recordings);
  await projection?.rebuildAll();
  return { events: await store.all(), added: p.added, recordings };
}

/** Undo the latest import inside its 7 days. Null when there is nothing to undo. */
export async function applyUndo(store: EventStore, projection: CardProjection | null, now: number): Promise<AppEvent[] | null> {
  const snap = await latestSnapshot(store, now);
  if (!snap) return null;
  await store.replaceAll(undoImport(snap));
  await deleteSnapshot(store, snap.id);
  await projection?.rebuildAll();
  return store.all();
}

/** The payload for the file, the share sheet and the link. */
export function backupPayload(events: readonly AppEvent[], recordings: readonly BackupRecording[], includePersonal: boolean): Promise<string> {
  return encodeBackup(selectForBackup(events, recordings, includePersonal));
}
