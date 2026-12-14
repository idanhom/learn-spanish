/**
 * Welcome back (MOT-08) and fresh start (MOT-09).
 * - Welcome back after 2 or more missed scheduling days, once: after that short session the day goes on as usual, so
 *   the learner can still take the lesson (autonomy, MOT-08). At most 5 minutes, the first 3 trials with retrievability at
 *   least 0.85, no overdue count before or during, one neutral line.
 * - Fresh start on the first open of each calendar week (Monday start) and month, and after 7 or more days away:
 *   one tap re-picks the target and plan; history and scheduler state are untouched (the `fresh_start` event only
 *   records the offer was taken).
 */
import { FRESH_START_GAP_DAYS, WELCOME_GAP_DAYS, WELCOME_WARMUP_R, WELCOME_WARMUP_TRIALS } from '../config';
import { daysBetween, schedulingDay } from '../core/day';
import type { AppEvent } from '../store/events';
import type { History } from './history';
import type { DueCard } from './trials';
import type { FreshReason } from './types';

/** Whole scheduling days missed since the last active day. */
export function missedDays(h: History): number {
  return h.lastActiveDay === undefined ? 0 : daysBetween(h.lastActiveDay, h.today) - 1;
}

export function isWelcomeBack(h: History): boolean {
  return missedDays(h) >= WELCOME_GAP_DAYS && h.welcomedToday !== true;
}

/** Monday of the week holding `day` (scheduling days). */
export function weekStart(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  const back = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - back);
  return date.toISOString().slice(0, 10);
}

/** The fresh-start offer for this open, or null. The first launch has its own welcome, so it never offers one. */
export function freshStartOffer(events: readonly AppEvent[], now: number): FreshReason | null {
  const today = schedulingDay(now);
  const opens = events.filter((e) => e.type === 'session_start' && e.ts <= now).map((e) => e.day).sort();
  const last = opens[opens.length - 1];
  if (last === undefined) return null;
  if (daysBetween(last, today) >= FRESH_START_GAP_DAYS) return 'gap';
  if (!opens.some((d) => d.slice(0, 7) === today.slice(0, 7))) return 'month';
  if (!opens.some((d) => d >= weekStart(today))) return 'week';
  return null;
}

/**
 * Welcome-back order: 3 warm-up cards with retrievability at least 0.85 (due ones first, then any reviewed card),
 * then the rest of the due cards by ascending retrievability, cut to `max` trials.
 */
export function welcomeOrder(due: readonly DueCard[], known: readonly DueCard[], max: number): DueCard[] {
  const high = (d: DueCard) => d.r >= WELCOME_WARMUP_R;
  const warm = [...due.filter(high), ...known.filter((k) => high(k) && !due.some((d) => d.id === k.id))]
    .slice(0, WELCOME_WARMUP_TRIALS);
  const rest = due.filter((d) => !warm.includes(d));
  return [...warm, ...rest].slice(0, Math.max(0, max));
}
