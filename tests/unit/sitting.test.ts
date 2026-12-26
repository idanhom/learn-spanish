/**
 * S74: a long classic lesson offers a clean stop after about 12 minutes, and the planner goes on with the
 * activities that are left, which also keeps the place after a closed tab.
 */
import { describe, expect, test } from 'vitest';
import { SITTING_MINUTES, SITTING_MIN_REST_MINUTES } from '../../src/config';
import { plan, sittingBreak, unitSessionSteps, wordsBreak } from '../../src/planner';
import type { SessionStep } from '../../src/planner/types';
import type { Step } from '../../src/store/events';
import { HOUR, T0, completeSession, fixtureUnit as unit } from './helpers/planner';

const MIN = 60_000;
const acts = unit.activities.filter((a) => a.session === 1);
const done = completeSession(unit, 1, T0 - HOUR).slice(0, 2);
const ctx = (completedSteps: Step[]) => ({ events: completedSteps, completedSteps, units: [unit], seed: 's' });
const ids = (steps: SessionStep[]) => steps.flatMap((s) => (s.type === 'unit' ? [s.activity.id] : []));

describe('the rest of a lesson', () => {
  test('the planner leaves out the activities already done, in a lesson left part-way', () => {
    expect(acts.length).toBeGreaterThan(2);
    const steps = plan({ now: T0, events: done, units: [unit], classic: true }).steps;
    expect(ids(steps)).toEqual(acts.slice(2).map((a) => a.id));
  });

  test('a lesson opened on its own (a preview) still holds every activity', () => {
    expect(ids(unitSessionSteps(unit, 1, ctx(done as Step[])))).toEqual(acts.map((a) => a.id));
    expect(ids(unitSessionSteps(unit, 1, { ...ctx(done as Step[]), rest: true }))).toEqual(acts.slice(2).map((a) => a.id));
  });

  test('an activity done only as a replay or in another unit is not left out', () => {
    const replay = completeSession(unit, 1, T0 - HOUR, 'replay').slice(0, 2) as Step[];
    expect(ids(unitSessionSteps(unit, 1, { ...ctx(replay), rest: true }))).toEqual(acts.map((a) => a.id));
    const other = (done as Step[]).map((s) => ({ ...s, unit: 'L9-U99' }));
    expect(ids(unitSessionSteps(unit, 1, { ...ctx(other), rest: true }))).toEqual(acts.map((a) => a.id));
  });
});

describe('a clean stop', () => {
  const steps = unitSessionSteps(unit, 1, ctx([]));
  const close: SessionStep = { type: 'close', lastOfUnit: false };
  const left = (n: number) => [...steps.slice(steps.length - n), close];
  const minutes = (xs: SessionStep[]) => xs.reduce((sum, s) => sum + (s.type === 'unit' ? s.activity.minutes : 0), 0);

  const first = steps[0] as SessionStep;

  test('offered once the sitting is long enough and enough of the lesson is left', () => {
    const rest = left(steps.length - 1);
    expect(minutes(rest)).toBeGreaterThan(SITTING_MIN_REST_MINUTES);
    expect(sittingBreak({ elapsedMs: SITTING_MINUTES * MIN, finished: first, remaining: rest, offered: false })).toBe(true);
    expect(sittingBreak({ elapsedMs: (SITTING_MINUTES - 1) * MIN, finished: first, remaining: rest, offered: false })).toBe(false);
  });

  test('not when little is left, not twice, and never before anything but lesson steps', () => {
    const little = left(1);
    expect(minutes(little)).toBeLessThanOrEqual(SITTING_MIN_REST_MINUTES);
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: first, remaining: little, offered: false })).toBe(false);
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: first, remaining: left(steps.length - 1), offered: true })).toBe(false);
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: first, remaining: [close], offered: false })).toBe(false);
    const scene: SessionStep = { type: 'scene', unit: unit.id, scene: { id: 'scn.x', session: 1, title_en: 'X', goal_en: 'Go.', start: 'e', beats: [{ id: 'e', kind: 'end' }] } };
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: first, remaining: [scene, close], offered: false })).toBe(false);
  });

  test('S80: inside a words step, at the end of a batch, once the sitting is long enough and words are left', () => {
    expect(wordsBreak({ elapsedMs: SITTING_MINUTES * MIN, offered: false, left: 4 })).toBe(true);
    expect(wordsBreak({ elapsedMs: (SITTING_MINUTES - 1) * MIN, offered: false, left: 4 })).toBe(false);
    expect(wordsBreak({ elapsedMs: 30 * MIN, offered: true, left: 4 })).toBe(false);
    expect(wordsBreak({ elapsedMs: 30 * MIN, offered: false, left: 0 })).toBe(false);
  });

  test('never before the lesson has begun: a long review block is no part of it', () => {
    const all = [...steps, close];
    const reviews: SessionStep = { type: 'review', trials: [] };
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: reviews, remaining: all, offered: false })).toBe(false);
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: undefined, remaining: all, offered: false })).toBe(false);
    const other = { ...first, unit: 'L9-U99' } as SessionStep;
    expect(sittingBreak({ elapsedMs: 30 * MIN, finished: other, remaining: left(steps.length - 1), offered: false })).toBe(false);
  });
});
