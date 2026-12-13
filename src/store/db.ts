/**
 * IndexedDB layout (ARC-05, ARC-06): database `learn-spanish-data`, version 1.
 * - `events`: the immutable log, keyPath `id`, indexes `ts`, `type`, `day`.
 * - `cards`: projection cache of FSRS card states, keyPath `id`.
 * - `meta`: device id, last seq and ts, projection marker, persistence result (out-of-line keys).
 * - `recordings`: audio blobs outside the log, keyPath `id`, index `created`.
 * - `snapshots`: pre-import undo, keyPath `id`, index `expires` (7 days).
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Card } from 'ts-fsrs';
import { DB_NAME, DB_VERSION } from '../config';
import type { AppEvent } from './events';

export interface ClockMeta {
  lastSeq: number;
  lastTs: number;
}

export interface ProjectionMarker {
  /** Projection code version: a change forces a rebuild */
  version: number;
  /** Number of events folded into the cache */
  count: number;
  /** Id of the last event folded, in log order */
  lastId: string | null;
}

export interface PersistMeta {
  result: boolean;
  /** Scheduling day of the request */
  date: string;
}

export interface MetaValues {
  device: string;
  clock: ClockMeta;
  projection: ProjectionMarker;
  persist: PersistMeta;
}

export interface StoredCard {
  id: string;
  /** ts-fsrs card state (Dates are stored by structured clone) */
  card: Card;
}

export interface Recording {
  id: string;
  created: number;
  pinned: boolean;
  blob: Blob;
  mime: string;
  /** Item id, task type and why it is pinned (SPE-17, src/recorder/retention.ts) */
  item?: string;
  task?: string;
  pin?: 'baseline' | 'first';
  durMs?: number;
  /** Voiced RMS in dBFS, measured by the worklet while recording; Compare matches it to the model */
  voicedDb?: number;
}

export interface Snapshot {
  id: string;
  created: number;
  expires: number;
  events: AppEvent[];
}

export interface LearnDB extends DBSchema {
  events: { key: string; value: AppEvent; indexes: { ts: number; type: string; day: string } };
  cards: { key: string; value: StoredCard };
  meta: { key: keyof MetaValues; value: MetaValues[keyof MetaValues] };
  recordings: { key: string; value: Recording; indexes: { created: number } };
  snapshots: { key: string; value: Snapshot; indexes: { expires: number } };
}

export type Db = IDBPDatabase<LearnDB>;

export function openLearnDb(name: string = DB_NAME): Promise<Db> {
  return openDB<LearnDB>(name, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        const events = db.createObjectStore('events', { keyPath: 'id' });
        events.createIndex('ts', 'ts');
        events.createIndex('type', 'type');
        events.createIndex('day', 'day');
        db.createObjectStore('cards', { keyPath: 'id' });
        db.createObjectStore('meta');
        db.createObjectStore('recordings', { keyPath: 'id' }).createIndex('created', 'created');
        db.createObjectStore('snapshots', { keyPath: 'id' }).createIndex('expires', 'expires');
      }
    },
  });
}

/** True for a storage-full failure, however the browser reports it (ARC-05). */
export function isQuotaError(e: unknown): boolean {
  if (typeof e !== 'object' || e === null) return false;
  const { name, code } = e as { name?: unknown; code?: unknown };
  return name === 'QuotaExceededError' || code === 22 || name === 'NS_ERROR_DOM_QUOTA_REACHED';
}
