/**
 * Recording retention and pinning (SPE-17), pure. Recordings live only in the device's `recordings` store and are
 * deleted 30 days after creation unless pinned. Pinned, for the then-and-now view: every `speak.baseline` recording
 * (mechanics, "Fields added after the first build"), and the first recording of each task type (app-architecture
 * "Store"), with a notice and an unpin button. A task type is the speak prompt kind, `pseudo` for read-aloud
 * items on invented words, or `kit` for personal-kit answers.
 */
import { RECORDING_RETENTION_DAYS } from '../config';
import type { SpeakItem } from '../content/types';

const DAY = 86_400_000;

export interface RecordingMeta {
  id: string;
  created: number;
  pinned: boolean;
  task?: string | undefined;
  item?: string | undefined;
  durMs?: number | undefined;
  pin?: PinReason | undefined;
}

export type PinReason = 'baseline' | 'first';

export function taskType(item: Pick<SpeakItem, 'prompt_kind' | 'pseudo'> | null): string {
  if (!item) return 'kit';
  return item.pseudo ? 'pseudo' : item.prompt_kind;
}

/** Why a new recording is pinned, or null. `existing` are the recordings already stored. */
export function pinReason(item: Pick<SpeakItem, 'baseline'> | null, task: string, existing: readonly RecordingMeta[]): PinReason | null {
  if (item?.baseline) return 'baseline';
  return existing.some((r) => r.task === task) ? null : 'first';
}

export function isExpired(r: RecordingMeta, now: number, days: number = RECORDING_RETENTION_DAYS): boolean {
  return !r.pinned && now - r.created >= days * DAY;
}

/** Ids to delete now. */
export function expiredIds(recs: readonly RecordingMeta[], now: number): string[] {
  return recs.filter((r) => isExpired(r, now)).map((r) => r.id);
}

/** Day the recording will be deleted, or null when pinned. */
export function deletesOn(r: RecordingMeta, days: number = RECORDING_RETENTION_DAYS): number | null {
  return r.pinned ? null : r.created + days * DAY;
}

export interface ThenAndNow {
  task: string;
  first: RecordingMeta;
  latest: RecordingMeta | null;
  count: number;
}

/** Per task type: the oldest recording kept (pinned when the rule applied) and the newest, for then-and-now. */
export function thenAndNow(recs: readonly RecordingMeta[]): ThenAndNow[] {
  const by = new Map<string, RecordingMeta[]>();
  for (const r of recs) {
    const k = r.task ?? 'other';
    by.set(k, [...(by.get(k) ?? []), r]);
  }
  return [...by].map(([task, rs]) => {
    const sorted = [...rs].sort((a, b) => a.created - b.created);
    const first = sorted[0] as RecordingMeta;
    const last = sorted[sorted.length - 1] as RecordingMeta;
    return { task, first, latest: last.id === first.id ? null : last, count: rs.length };
  });
}
