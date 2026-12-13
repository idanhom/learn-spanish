import { describe, expect, test } from 'vitest';
import { DAILY_MINUTES_DEFAULT, WEEKLY_TARGET_DEFAULT } from '../../src/config';
import { currentVisions, needsWelcome, validVision, visionEvent, welcomeSettings } from '../../src/habits/onboarding';
import { currentPlan } from '../../src/habits/plans';
import { latestSettings } from '../../src/habits/ring';
import { learnerName } from '../../src/dialogue';
import type { EventInput } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { T0 } from './helpers/planner';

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
