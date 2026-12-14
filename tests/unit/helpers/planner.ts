/** Log builders for planner, learner and dialogue tests. */
import type { Unit } from '../../../src/content/types';
import type { AppEvent, EventInput, Rating } from '../../../src/store/events';
import fixture from '../../fixtures/content/units/L0-U01.json';
import { review, stamp } from './logs';

export const fixtureUnit = fixture as unknown as Unit;
export const HOUR = 3_600_000;
export const DAY = 86_400_000;
/** Monday 2 March 2026, 10:00 in the test zone (America/New_York). */
export const T0 = new Date(2026, 2, 2, 10).getTime();

/** Completed `step` events for every activity of session `n`. */
export function completeSession(unit: Unit, n: number, ts: number, context: 'unit' | 'replay' | 'placeout' = 'unit'): AppEvent[] {
  return unit.activities.filter((a) => a.session === n).map((a, i) => stamp({
    type: 'step', unit: unit.id, n, activity: a.id, kind: a.kind, strand: a.strand, ms: a.minutes * 60_000, completed: true, context,
  }, ts + i * 60_000));
}

export function introduce(items: string[], ts: number): AppEvent {
  return stamp({ type: 'exposure', items, source: 'intro', ref: 'act.test' }, ts);
}

export function graded(cards: string[], rating: Rating, ts: number, extra: Partial<Extract<EventInput, { type: 'review' }>> = {}): AppEvent {
  return stamp(review(cards, rating, extra), ts);
}

export function sessionStart(ts: number): AppEvent {
  return stamp({ type: 'session_start', size: 'standard', dueCount: 0 }, ts);
}

/** `n` graded reviews of distinct cards on one day, first-attempt correct unless `wrong` says otherwise. */
export function reviewDay(day: number, n: number, wrong = 0, prefix = 'lx.r'): AppEvent[] {
  return Array.from({ length: n }, (_, i) => graded([`${prefix}${i}:audio_meaning`], i < wrong ? 1 : 3, T0 + day * DAY + i * 60_000));
}

/** Every session of `unit` completed, the last one at `lastTs` and the earlier ones `gap` apart before it. */
export function completeUnit(unit: Unit, lastTs: number, gap = DAY): AppEvent[] {
  const ns = unit.sessions.map((s) => s.n);
  const last = Math.max(...ns);
  return ns.flatMap((n) => completeSession(unit, n, lastTs - (last - n) * gap));
}

/** The session that holds the first activity of `kind` (the example unit's shape, read from the fixture, not assumed). */
export function sessionOf(unit: Unit, kind: Unit['activities'][number]['kind'], nth = 0): number {
  const a = unit.activities.filter((x) => x.kind === kind)[nth];
  if (!a) throw new Error(`fixture has no ${kind} activity ${nth}`);
  return a.session;
}
