/**
 * The weekly ring (MOT-06, MOT-07): active days this week (Monday start, scheduling days) against a learner-chosen
 * target of 1 to 7, default 5. A day is active when the learner completes the planned session, or grades 10 due
 * reviews in a session (all of them when fewer were due at its start), or completes one listening step; the minimum
 * session counts the same as the planned one. A completed session with no answer and no finished step earns nothing. No streak, and no count ever resets or drops for a missed day.
 * Replays earn no credit (APP-09). S73: a finished piece of a lesson (a unit step, or a scene played for the first
 * time) makes the day active without the close being tapped, and so do 10 graded answers of any kind in one day.
 */
import { ACTIVE_DAY_REVIEWS, WEEKLY_TARGET_DEFAULT, WEEKLY_TARGET_MAX, WEEKLY_TARGET_MIN } from '../config';
import { addDays, schedulingDay } from '../core/day';
import { weekStart } from '../planner/welcome';
import { isLessonStep, type AppEvent } from '../store/events';

/** The latest learner setting of each kind, from `settings` events in log order. */
export function latestSettings(events: readonly AppEvent[]): {
  weeklyTarget: number; dailyMinutes?: number; planDays?: number[]; reminderTime?: string; retention?: number;
} {
  const out: { weeklyTarget: number; dailyMinutes?: number; planDays?: number[]; reminderTime?: string; retention?: number } = {
    weeklyTarget: WEEKLY_TARGET_DEFAULT,
  };
  for (const e of events) {
    if (e.type !== 'settings') continue;
    if (e.weeklyTarget !== undefined) out.weeklyTarget = Math.min(WEEKLY_TARGET_MAX, Math.max(WEEKLY_TARGET_MIN, e.weeklyTarget));
    if (e.dailyMinutes !== undefined) out.dailyMinutes = e.dailyMinutes;
    if (e.planDays !== undefined) out.planDays = [...e.planDays];
    if (e.reminderTime !== undefined) out.reminderTime = e.reminderTime;
    if (e.retention !== undefined) out.retention = e.retention;
  }
  return out;
}

/** Active scheduling days by the MOT-07 rule, ascending. */
export function activeDaysMot07(events: readonly AppEvent[]): string[] {
  const days = new Set<string>();
  const due = new Map<string, number>();
  const graded = new Map<string, number>();
  const daysOf = new Map<string, string>();
  const worked = new Set<string>();
  const answers = new Map<string, number>();
  const scenes = new Set<string>();
  for (const e of events) {
    if (e.type === 'review') answers.set(e.day, (answers.get(e.day) ?? 0) + 1);
    if (e.type === 'step' && isLessonStep(e)) {
      // A finished scene played again is a replay (APP-09).
      if (e.context === 'unit' || !scenes.has(e.activity)) days.add(e.day);
      if (e.kind === 'scene') scenes.add(e.activity);
    }
    if (e.type === 'session_start') {
      due.set(e.id, e.dueCount);
      daysOf.set(e.id, e.day);
    } else if (e.type === 'session_end' && e.completed && (e.trials > 0 || (e.session !== undefined && worked.has(e.session)))) days.add(e.day);
    else if (e.type === 'step' && e.completed && e.kind === 'listening' && e.context !== 'replay') days.add(e.day);
    if (e.type === 'step' && e.completed && e.session) worked.add(e.session);
    else if (e.type === 'review' && e.cards.length && e.session) graded.set(e.session, (graded.get(e.session) ?? 0) + 1);
  }
  for (const [session, n] of graded) {
    const dueCount = due.get(session);
    const day = daysOf.get(session);
    if (dueCount === undefined || day === undefined || dueCount === 0) continue;
    if (n >= Math.min(ACTIVE_DAY_REVIEWS, dueCount)) days.add(day);
  }
  for (const [day, n] of answers) if (n >= ACTIVE_DAY_REVIEWS) days.add(day);
  return [...days].sort();
}

export interface WeekRing {
  /** Monday of the week */
  week: string;
  days: string[];
  /** The 7 days of the week, Monday first, with their state */
  marks: { day: string; active: boolean; today: boolean; future: boolean }[];
  active: number;
  target: number;
}

export function weekRing(events: readonly AppEvent[], now: number, offsetWeeks = 0): WeekRing {
  const today = schedulingDay(now);
  const week = addDays(weekStart(today), offsetWeeks * 7);
  const all = new Set(activeDaysMot07(events));
  const marks = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(week, i);
    return { day, active: all.has(day), today: day === today, future: day > today };
  });
  return { week, days: marks.filter((m) => m.active).map((m) => m.day), marks, active: marks.filter((m) => m.active).length, target: latestSettings(events).weeklyTarget };
}

/** Whole weeks before this one, most recent first, that ended below target (for the plan review, MOT-11). */
export function weeksBelowTarget(events: readonly AppEvent[], now: number, weeks: number): boolean[] {
  return Array.from({ length: weeks }, (_, i) => {
    const r = weekRing(events, now, -(i + 1));
    return r.active < r.target;
  });
}
