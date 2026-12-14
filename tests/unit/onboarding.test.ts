import { describe, expect, test } from 'vitest';
import { DAILY_MINUTES_DEFAULT, WEEKLY_TARGET_DEFAULT } from '../../src/config';
import {
  currentVisions, needsWelcome, notNow, setupOffer, unitSessionsDone, validVision, visionEvent, welcomeSettings,
} from '../../src/habits/onboarding';
import { currentPlan } from '../../src/habits/plans';
import { latestSettings } from '../../src/habits/ring';
import { learnerName } from '../../src/dialogue';
import type { EventInput } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { DAY, T0 } from './helpers/planner';

/** A completed unit step stamped with its session id. */
const unitStep = (session: string, ts: number) =>
  ({ ...stamp({ type: 'step', unit: 'L0-U01', n: 1, activity: 'a1', kind: 'words', strand: 'input', ms: 1000, completed: true, context: 'unit' }, ts), session });

describe('setup after the first lessons (S32)', () => {
  const one = [unitStep('s1', T0)];
  const two = [...one, unitStep('s2', T0 + DAY), unitStep('s2', T0 + DAY + 1000)];

  test('counts sessions with a completed unit step, not steps', () => {
    expect(unitSessionsDone([])).toBe(0);
    expect(unitSessionsDone(two)).toBe(2);
    const replay = { ...stamp({ type: 'step', activity: 'ep', kind: 'episode', strand: 'input', ms: 1, completed: true, context: 'replay' }, T0), session: 's3' };
    expect(unitSessionsDone([...two, replay])).toBe(2);
  });

  test('time and plan after the first lesson, moments after the second, nothing before', () => {
    expect(setupOffer([], T0, {}, true)).toBeNull();
    expect(setupOffer(one, T0, {}, true)).toBe('time');
    expect(setupOffer(two, T0 + DAY, {}, true)).toBe('moments');
    // Without preset moments in the course, the second offer is the time again.
    expect(setupOffer(two, T0 + DAY, {}, false)).toBe('time');
  });

  test('an offer that is done, or whose answer is already in the log, does not come back', () => {
    expect(setupOffer(one, T0, { time: { done: true } }, true)).toBeNull();
    const plan = stamp({ type: 'plan', ifThen: { cue: 'coffee', place: 'kitchen', action: 'one exercise' } }, T0);
    expect(setupOffer([...one, plan], T0, {}, true)).toBeNull();
    const picked = stamp(visionEvent([{ scene: 'tacos', candos: ['cd.L0-U04.1', 'cd.L0-U04.2'], moment: 'm.tacos' }]) as EventInput, T0);
    expect(setupOffer([...two, picked], T0 + DAY, {}, true)).toBe('time');
    expect(setupOffer([...two, picked], T0 + DAY, { time: { done: true } }, true)).toBeNull();
  });

  test('after 2 "Not now" taps an offer rests 14 days, then shows once more, then stops', () => {
    let o = notNow(undefined, T0);
    expect(o).toEqual({ dismissed: 1, last: T0 });
    expect(setupOffer(one, T0 + DAY, { time: o }, true)).toBe('time');
    o = notNow(o, T0 + DAY);
    expect(setupOffer(one, T0 + 2 * DAY, { time: o }, true)).toBeNull();
    expect(setupOffer(one, T0 + 15 * DAY, { time: o }, true)).toBe('time');
    o = notNow(o, T0 + 15 * DAY);
    expect(setupOffer(one, T0 + 60 * DAY, { time: o }, true)).toBeNull();
  });
});

describe('first-launch welcome (#/welcome)', () => {
  test('shows only on an empty log, once', () => {
    expect(needsWelcome([], undefined)).toBe(true);
    expect(needsWelcome([], true)).toBe(false);
    expect(needsWelcome([stamp({ type: 'session_start', size: 'standard', dueCount: 0 }, T0)], undefined)).toBe(false);
  });

  test('answers become settings; skipping or keeping the defaults writes nothing (MOT-16, S25)', () => {
    expect(welcomeSettings({})).toBeNull();
    expect(welcomeSettings({ name: '   ', dailyMinutes: DAILY_MINUTES_DEFAULT, weeklyTarget: WEEKLY_TARGET_DEFAULT })).toBeNull();
    const e = welcomeSettings({ name: ' Alex ', dailyMinutes: 30, weeklyTarget: 4 });
    expect(e).toEqual({ type: 'settings', learnerName: 'Alex', dailyMinutes: 30, weeklyTarget: 4 });
    const evs = [stamp(e as EventInput, T0)];
    expect(learnerName(evs)).toBe('Alex');
    expect(latestSettings(evs)).toMatchObject({ dailyMinutes: 30, weeklyTarget: 4 });
  });

  test('a vision scene needs words and at least 2 can-dos, and keeps the if-then plan (MOT-24, MOT-10)', () => {
    expect(validVision({ scene: 'ordering tacos', candos: ['cd.L0-U04.1'] })).toBe(false);
    expect(validVision({ scene: ' ', candos: ['cd.L0-U04.1', 'cd.L0-U04.2'] })).toBe(false);
    expect(validVision({ scene: 'ordering tacos', candos: ['cd.L0-U04.1', 'cd.L0-U04.1'] })).toBe(false);
    expect(visionEvent([{ scene: 'x', candos: ['a'] }])).toBeNull();
    const v = visionEvent([{ scene: ' ordering tacos ', candos: ['cd.L0-U04.1', 'cd.L0-U04.2'] }]);
    expect(v).toEqual({ type: 'plan', visions: [{ scene: 'ordering tacos', candos: ['cd.L0-U04.1', 'cd.L0-U04.2'] }] });
    const plan = stamp({ type: 'plan', ifThen: { cue: 'coffee', place: 'kitchen', action: 'one exercise' } }, T0);
    const evs = [plan, stamp(v as EventInput, T0 + 1000)];
    expect(currentVisions(evs)).toEqual(v?.visions);
    expect(currentPlan(evs).ifThen?.cue).toBe('coffee');
  });
});
