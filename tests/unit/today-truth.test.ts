/**
 * Today and the close say what is true (S71 to S73): one name for a lesson, a day when reviews hold the lesson says
 * so, a scene day is an active day, and the backup offer is not repeated at every close.
 */
import { describe, expect, test } from 'vitest';
import { backupReminder } from '../../src/backup';
import { ACTIVE_DAY_REVIEWS, SHORT_SESSION_MINUTES } from '../../src/config';
import type { Unit } from '../../src/content/types';
import { activeDaysMot07 } from '../../src/habits/ring';
import { heldLesson, history, lessonTitle, nextLesson, nextSession, plan, planContext, reviewMinutes, sessionChoices, shortReviewMinutes, unitProgress } from '../../src/planner';
import { newCard } from '../../src/scheduler/fsrs';
import { emptyState } from '../../src/scheduler/replay';
import type { PlayScene } from '../../src/scene/types';
import type { AppEvent, EventInput, Step } from '../../src/store/events';
import { review, stamp } from './helpers/logs';
import { DAY, HOUR, T0, completeSession, fixtureUnit, sessionStart } from './helpers/planner';

const scene = (n: number): PlayScene => ({
  id: `scn.T.${n}`, session: n, title_en: `Scene ${n}`, goal_en: `Do thing ${n}.`, start: 'end', beats: [{ id: 'end', kind: 'end' }],
});
const unit = { ...fixtureUnit, play: { scenes: [scene(1), scene(2)] } } as Unit;
const units = [unit];
const played = (n: number, ts: number, session?: string): AppEvent => stamp({
  type: 'step', unit: unit.id, n, activity: `scn.T.${n}`, kind: 'scene', strand: 'output', ms: 300_000, completed: true, context: 'replay', ...(session ? { session } : {}),
} as EventInput, ts);
const steps = (evs: readonly AppEvent[]) => evs.filter((e): e is Step => e.type === 'step');
const next = (evs: readonly AppEvent[], now: number) => nextSession(units, unitProgress(units, steps(evs)), planContext({ now, events: [...evs], units }).today);

describe('one name for a lesson', () => {
  test('the scene title where a scene stands for the lesson, the classic title once the classic lesson was begun', () => {
    const n1 = next([], T0)!;
    expect(lessonTitle(n1, [])).toBe('Scene 1');
    const begun = completeSession(unit, 1, T0).slice(0, 1);
    expect(lessonTitle(next(begun, T0)!, begun)).toBe(unit.sessions[0]?.title_en);
    expect(lessonTitle(next([], T0)!, [], true)).toBe(unit.sessions[0]?.title_en);
  });

  test('the close names the next lesson with its goal and the day it opens', () => {
    const evs = [played(1, T0)];
    const ctx = planContext({ now: T0 + HOUR, events: evs, units });
    const n = nextLesson(units, evs, ctx.today);
    expect(n).toMatchObject({ title: 'Scene 2', goal: 'Do thing 2.' });
    // Only a lesson with a day gap says when it opens.
    const gap = unit.sessions.find((s) => s.n === 2)?.min_day_gap ?? 0;
    expect(n?.opensOn !== undefined).toBe(gap > 0);
  });

  test('a lesson without a scene keeps its unit and title', () => {
    const plain = [fixtureUnit];
    const ctx = planContext({ now: T0, events: [], units: plain });
    expect(nextLesson(plain, [], ctx.today)).toEqual({ title: `${fixtureUnit.title}: ${fixtureUnit.sessions[0]?.title_en}` });
  });
});

describe('a day when the reviews hold the lesson', () => {
  const heavy = () => {
    const state = emptyState();
    for (let i = 0; i < 300; i++) state.cards.set(`lx.load${i}:audio_meaning`, newCard(T0 - DAY));
    return state;
  };
  const starts = Array.from({ length: 3 }, (_, i) => sessionStart(T0 - 10 * DAY + i * HOUR));

  test('no button names the lesson, and Today can say which lesson waits and why', () => {
    const ctx = planContext({ now: T0, events: starts, units, state: heavy() });
    const choices = sessionChoices(ctx);
    expect(choices.some((c) => c.title_en !== undefined)).toBe(false);
    expect(choices.some((c) => c.scene)).toBe(false);
    expect(heldLesson(ctx)).toEqual({ reason: 'budget', title: 'Scene 1' });
  });

  test('the rest of a lesson already begun is not held: its new words are in the reviews already (S74)', () => {
    const begun = completeSession(fixtureUnit, 1, T0 - DAY).slice(0, 2);
    const fresh = planContext({ now: T0, events: starts, units: [fixtureUnit], state: heavy(), classic: true });
    expect(heldLesson(fresh)?.reason).toBe('budget');
    const ctx = planContext({ now: T0, events: [...starts, ...begun], units: [fixtureUnit], state: heavy(), classic: true });
    expect(heldLesson(ctx)).toBeNull();
    expect(plan({ now: T0, events: [...starts, ...begun], units: [fixtureUnit], state: heavy(), classic: true }).steps.some((s) => s.type === 'unit')).toBe(true);
  });

  test('a lesson stopped inside its first step is begun too: the stop said that the rest comes next time (S80)', () => {
    const [first] = completeSession(fixtureUnit, 1, T0 - DAY);
    const open = { ...first, completed: false } as AppEvent;
    const input = { now: T0, events: [...starts, open], units: [fixtureUnit], state: heavy(), classic: true };
    expect(heldLesson(planContext(input))).toBeNull();
    expect(plan(input).steps.some((s) => s.type === 'unit')).toBe(true);
  });

  test('a day with room names the lesson and holds nothing', () => {
    const ctx = planContext({ now: T0, events: [], units });
    expect(sessionChoices(ctx)[0]).toMatchObject({ kind: 'continue', title_en: 'Scene 1', scene: true });
    expect(heldLesson(ctx)).toBeNull();
  });
});

describe('reviews in minutes', () => {
  test('what today asks, at the learner\'s own pace and never past the cap', () => {
    expect(reviewMinutes(0, 60, 20)).toBe(0);
    expect(reviewMinutes(3, 60, 20)).toBe(1);
    expect(reviewMinutes(30, 60, 20)).toBe(10);
    expect(reviewMinutes(200, 60, 20)).toBe(20);
  });

  test('the reviews button names the session it starts, which is the short one, not the whole day', () => {
    expect(shortReviewMinutes(0, 60, 20)).toBe(0);
    expect(shortReviewMinutes(3, 60, 20)).toBe(1);
    expect(shortReviewMinutes(12, 60, 20)).toBe(4);
    expect(shortReviewMinutes(40, 60, 15)).toBe(SHORT_SESSION_MINUTES);
    // What the button says is what the short session holds.
    const state = emptyState();
    for (let i = 0; i < 80; i++) state.cards.set(`lx.load${i}:audio_meaning`, newCard(T0 - DAY));
    const ctx = planContext({ now: T0, events: [], units, state, size: 'short' });
    const trials = plan(ctx.input, ctx).steps.reduce((n, s) => n + (s.type === 'review' ? s.trials.length : 0), 0);
    expect(Math.round((trials * ctx.secondsPerTrial) / 60)).toBe(shortReviewMinutes(ctx.due.length, ctx.cap, ctx.secondsPerTrial));
  });
});

describe('active days', () => {
  const start = (ts: number, due = 0) => stamp({ type: 'session_start', size: 'standard', dueCount: due }, ts);

  test('a finished scene makes the day active, even when the close was never tapped', () => {
    const s = start(T0);
    const evs = [s, played(1, T0 + 1000, s.id)];
    expect(activeDaysMot07(evs)).toHaveLength(1);
    expect(history(evs, T0 + HOUR).activeDays).toHaveLength(1);
  });

  test('a finished scene played again earns no second day (APP-09)', () => {
    const evs = [played(1, T0), played(1, T0 + 2 * DAY)];
    expect(activeDaysMot07(evs)).toHaveLength(1);
    expect(history(evs, T0 + 3 * DAY).activeDays).toHaveLength(1);
  });

  test('ten graded answers of any kind in a day make it active; nine do not', () => {
    const answers = (n: number, day: number) => Array.from({ length: n }, (_, i) => stamp(review([], 3, { item: `it.${i}`, context: 'lesson' }), T0 + day * DAY + i * 1000));
    expect(activeDaysMot07(answers(ACTIVE_DAY_REVIEWS, 0))).toHaveLength(1);
    expect(activeDaysMot07(answers(ACTIVE_DAY_REVIEWS - 1, 0))).toHaveLength(0);
  });
});

describe('the backup offer while storage is not persisted', () => {
  const day = (n: number): AppEvent[] => completeSession(fixtureUnit, 1, T0 + n * DAY);
  const three = [...day(0), ...day(1), ...day(2)];

  test('a backup of the last 7 days keeps it away, an older one does not', () => {
    const backed = [...three, stamp({ type: 'backup', method: 'file', events: 3 }, T0 + 2 * DAY + HOUR)];
    expect(backupReminder(backed, T0 + 3 * DAY, false)).toBeNull();
    expect(backupReminder(backed, T0 + 8 * DAY, false)).toBeNull();
    expect(backupReminder(backed, T0 + 9 * DAY + 2 * HOUR, false)).toEqual({ kind: 'unpersisted' });
  });

  test('"Not now" keeps it away for 7 days, then it is offered again', () => {
    expect(backupReminder(three, T0 + 3 * DAY, false)).toEqual({ kind: 'unpersisted' });
    expect(backupReminder(three, T0 + 3 * DAY, false, T0 + 2 * DAY)).toBeNull();
    expect(backupReminder(three, T0 + 10 * DAY, false, T0 + 2 * DAY)).toEqual({ kind: 'unpersisted' });
  });
});
