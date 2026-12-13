/**
 * Import (ARC-12): after the payload checks, show counts of items and reviews and the date range, then merge (the
 * union of events by id, followed by a full replay) or replace; the pre-import events stay in `snapshots` as a
 * one-tap undo for 7 days. Pure planning only: the store writes the result.
 */
import { SNAPSHOT_DAYS } from '../config';
import { parseCardId } from '../scheduler/cards';
import { sortEvents, type AppEvent } from '../store/events';
import type { Snapshot } from '../store/db';
import type { BackupData } from './payload';

export interface ImportSummary {
  events: number;
  /** Distinct items with a review or an exposure */
  items: number;
  reviews: number;
  recordings: number;
  from?: string;
  to?: string;
}

export function summarize(data: BackupData): ImportSummary {
  const items = new Set<string>();
  let reviews = 0;
  const days: string[] = [];
  for (const e of data.events) {
    days.push(e.day);
    if (e.type === 'review') {
      reviews += 1;
      for (const t of e.targets) items.add(t);
      for (const c of e.cards) if (parseCardId(c).kind !== 'error') items.add(parseCardId(c).item);
    } else if (e.type === 'exposure') for (const i of e.items) items.add(i);
  }
  days.sort();
  const s: ImportSummary = { events: data.events.length, items: items.size, reviews, recordings: data.recordings.length };
  if (days.length) {
    s.from = days[0] as string;
    s.to = days[days.length - 1] as string;
  }
  return s;
}

/** Union by event id; an id already on this device keeps its stored copy. Sorted in log order. */
export function mergeEvents(current: readonly AppEvent[], incoming: readonly AppEvent[]): AppEvent[] {
  const byId = new Map<string, AppEvent>();
  for (const e of incoming) byId.set(e.id, e);
  for (const e of current) byId.set(e.id, e);
  return sortEvents([...byId.values()]);
}

export type ImportMode = 'merge' | 'replace';

export interface ImportPlan {
  /** The log after the import; the caller replaces the store's log with it and rebuilds every projection */
  events: AppEvent[];
  /** Events new to this device */
  added: number;
  snapshot: Snapshot;
}

export function makeSnapshot(events: readonly AppEvent[], now: number, id = `snap-${now}`): Snapshot {
  return { id, created: now, expires: now + SNAPSHOT_DAYS * 86_400_000, events: [...events] };
}

export function planImport(current: readonly AppEvent[], data: BackupData, mode: ImportMode, now: number): ImportPlan {
  const events = mode === 'merge' ? mergeEvents(current, data.events) : sortEvents(data.events);
  const have = new Set(current.map((e) => e.id));
  return { events, added: events.filter((e) => !have.has(e.id)).length, snapshot: makeSnapshot(current, now) };
}

/** The undo offer lasts 7 days. */
export function undoAvailable(s: Snapshot | undefined, now: number): boolean {
  return s !== undefined && now < s.expires;
}

/** Undo: the snapshot's events are the log again. */
export function undoImport(s: Snapshot): AppEvent[] {
  return sortEvents(s.events);
}
