/**
 * Backup reminders, shown at session end only, never during an exercise (app-architecture "Backup"; synthesis,
 * failure mode 8):
 * - storage not persisted: at every session end from the third active day;
 * - persisted: 30 days after the last `backup` event (or after the first active day when there is none).
 * And the iOS Safari tab notice (ARC-09): in a tab (not standalone) with stored progress, at most weekly.
 * An active day here is a scheduling day with a graded review or a completed step (replays excluded, APP-09).
 */
import { BACKUP_PERSISTED_DAYS, BACKUP_REMINDER_FROM_DAY, IOS_NOTICE_DAYS } from '../config';
import { schedulingDay } from '../core/day';
import type { AppEvent } from '../store/events';

export type Reminder = { kind: 'unpersisted' } | { kind: 'persisted'; daysSince: number } | null;

export function activeDays(events: readonly AppEvent[], now: number): string[] {
  const today = schedulingDay(now);
  const days = new Set<string>();
  for (const e of events) {
    if (e.day > today) continue;
    if ((e.type === 'review' && e.cards.length) || (e.type === 'step' && e.completed && e.context !== 'replay')) days.add(e.day);
  }
  return [...days].sort();
}

/** The reminder for this session end. `persisted` is the stored result of `navigator.storage.persisted()`. */
export function backupReminder(events: readonly AppEvent[], now: number, persisted: boolean | undefined): Reminder {
  const days = activeDays(events, now);
  if (!persisted) return days.length >= BACKUP_REMINDER_FROM_DAY ? { kind: 'unpersisted' } : null;
  const backups = events.filter((e) => e.type === 'backup').map((e) => e.ts);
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
