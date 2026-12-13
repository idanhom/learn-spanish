/**
 * Persistent storage request (ARC-07). Call only inside a tap: the "Done for today" tap after the first completed
 * unit session, and the first tap after a launch in standalone display mode. Never on load. The result and the
 * scheduling day go to `meta.persist`.
 */
import { schedulingDay } from '../core/day';
import type { EventStore } from './writer';

export interface StorageLike {
  persist?: () => Promise<boolean>;
  persisted?: () => Promise<boolean>;
}

export async function requestPersistence(store: EventStore, now: number, storage?: StorageLike): Promise<boolean> {
  const s = storage ?? (typeof navigator === 'undefined' ? undefined : (navigator.storage as StorageLike | undefined));
  let result = false;
  try {
    result = (await s?.persist?.()) ?? false;
  } catch {
    result = false;
  }
  await store.putMeta('persist', { result, date: schedulingDay(now) });
  return result;
}

/** Whether storage is persisted now (read at session end for the backup reminder). */
export async function isPersisted(storage?: StorageLike): Promise<boolean> {
  const s = storage ?? (typeof navigator === 'undefined' ? undefined : (navigator.storage as StorageLike | undefined));
  try {
    return (await s?.persisted?.()) ?? false;
  } catch {
    return false;
  }
}
