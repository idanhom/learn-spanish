/**
 * Backup reminders, shown at session end only, never during an exercise (app-architecture "Backup"; synthesis,
 * failure mode 8):
 * - storage not persisted: at a session end from the third active day, unless a backup was made or the offer was
 *   answered with "Not now" in the last 7 days (S73);
 * - persisted: 30 days after the last `backup` event (or after the first active day when there is none).
 * And the iOS Safari tab notice (ARC-09): in a tab (not standalone) with stored progress, at most weekly.
 * An active day here is a scheduling day with a graded review or a completed step (replays excluded, APP-09).
 */
import { BACKUP_PERSISTED_DAYS, BACKUP_REMINDER_FROM_DAY, BACKUP_UNPERSISTED_DAYS, IOS_NOTICE_DAYS } from '../config';
import { isLessonStep } from '../store/events';
import { schedulingDay } from '../core/day';
import type { AppEvent } from '../store/events';

export type Reminder = { kind: 'unpersisted' } | { kind: 'persisted'; daysSince: number } | null;

export function activeDays(events: readonly AppEvent[], now: number): string[] {
  const today = schedulingDay(now);
  const days = new Set<string>();
  for (const e of events) {
    if (e.day > today) continue;
    // A finished scene is a lesson (S48), though it is logged as a replay.
    if ((e.type === 'review' && e.cards.length) || (e.type === 'step' && e.completed && e.context !== 'replay') || isLessonStep(e)) days.add(e.day);
  }
  return [...days].sort();
}

/**
 * The reminder for this session end. `persisted` is the stored result of `navigator.storage.persisted()`; `later`
 * is when the learner last answered the offer with "Not now".
 */
export function backupReminder(events: readonly AppEvent[], now: number, persisted: boolean | undefined, later?: number): Reminder {
  const days = activeDays(events, now);
  const backups = events.filter((e) => e.type === 'backup').map((e) => e.ts);
  if (!persisted) {
    if (days.length < BACKUP_REMINDER_FROM_DAY) return null;
    const quiet = Math.max(later ?? -Infinity, ...backups);
    return now - quiet >= BACKUP_UNPERSISTED_DAYS * 86_400_000 ? { kind: 'unpersisted' } : null;
  }
  const first = events.filter((e) => days.includes(e.day)).map((e) => e.ts);
  const since = backups.length ? Math.max(...backups) : first.length ? Math.min(...first) : undefined;
  if (since === undefined) return null;
  const daysSince = Math.floor((now - since) / 86_400_000);
  return daysSince >= BACKUP_PERSISTED_DAYS ? { kind: 'persisted', daysSince } : null;
}

export interface IosNoticeInput {
  /** iOS or iPadOS */
  ios: boolean;
  /** `display-mode: standalone` */
  standalone: boolean;
  hasProgress: boolean;
  /** When the notice was last shown */
  lastShown?: number;
  now: number;
}

export function iosTabNotice(i: IosNoticeInput): boolean {
  if (!i.ios || i.standalone || !i.hasProgress) return false;
  return i.lastShown === undefined || i.now - i.lastShown >= IOS_NOTICE_DAYS * 86_400_000;
}
