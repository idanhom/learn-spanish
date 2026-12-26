/**
 * "Words that stayed" (S76; ASM-14, APP-02): the one number that says whether the course works for this learner.
 * A word counts when it was first met 21 or more days before it was asked, and had rested for a week or more since
 * its last answer. Each word counts once a week, by its first such answer, and it stayed when that answer was right
 * at the first try without a hint (an override counts as the learner's verdict). Under 10 such words the number says
 * nothing and is not shown. Counts only: never a share of the course, never a score. Pure.
 */
import { STAYED_MET_DAYS, STAYED_MIN_WORDS, STAYED_REST_DAYS } from '../config';
import { addDays, daysBetween, schedulingDay } from '../core/day';
import { weekStart } from '../planner/welcome';
import { isCorrect } from '../scheduler/grades';
import { activePlaceouts } from '../store/placeouts';
import { sortEvents, type AppEvent, type Rating } from '../store/events';

export interface Stayed {
  /** Monday of the week */
  week: string;
  /** Words asked after a real rest */
  asked: number;
  /** Of those, right at the first try without a hint */
  right: number;
  /** Enough words to say something */
  shown: boolean;
}

const isWord = (id: string): boolean => id.startsWith('lx.') || id.startsWith('ch.');

/** The week `offsetWeeks` from this one (0: this week, -1: last week). */
export function wordsThatStayed(events: readonly AppEvent[], now: number, offsetWeeks = 0): Stayed {
  const week = addDays(weekStart(schedulingDay(now)), offsetWeeks * 7);
  const end = addDays(week, 7);
  const sorted = sortEvents(activePlaceouts(events));
  const over = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'override') over.set(e.review, e.rating);
  const met = new Map<string, string>();
  const last = new Map<string, string>();
  const counted = new Map<string, boolean>();
  for (const e of sorted) {
    if (e.type === 'exposure') {
      if (e.source === 'intro' || e.source === 'placeout') for (const id of e.items) if (!met.has(id)) met.set(id, e.day);
      continue;
    }
    // A place-out pass is no answer after a rest: it is the first meeting.
    if (e.type !== 'review') continue;
    for (const id of new Set(e.targets.filter(isWord))) {
      const first = met.get(id);
      const before = last.get(id);
      if (!first) met.set(id, e.day);
      last.set(id, e.day);
      if (e.context === 'placeout' || e.day < week || e.day >= end || counted.has(id)) continue;
      if (!first || !before || daysBetween(first, e.day) < STAYED_MET_DAYS || daysBetween(before, e.day) < STAYED_REST_DAYS) continue;
      counted.set(id, e.attempts === 1 && !e.hinted && isCorrect(over.get(e.id) ?? e.rating));
    }
  }
  const right = [...counted.values()].filter(Boolean).length;
  return { week, asked: counted.size, right, shown: counted.size >= STAYED_MIN_WORDS };
}

/** The latest week with enough words to show: this week, else the one before. Null when neither has. */
export function latestStayed(events: readonly AppEvent[], now: number): Stayed | null {
  const here = wordsThatStayed(events, now);
  if (here.shown) return here;
  const before = wordsThatStayed(events, now, -1);
  return before.shown ? before : null;
}
