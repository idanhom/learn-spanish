import { describe, expect, test } from 'vitest';
import course from '../../content/course.json';
import type { Moment } from '../../src/content/types';
import { findMoment, momentPath, momentStepsChanged } from '../../src/habits/moments';
import { currentVisions, validVision, visionEvent } from '../../src/habits/onboarding';
import { candoChanges } from '../../src/progress/candos';
import type { AppEvent, EventInput } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { DAY, T0, fixtureUnit as unit } from './helpers/planner';

const [cd1, cd2] = unit.cando as [typeof unit.cando[0], typeof unit.cando[0]];
const moment: Moment = {
  id: 'm.test',
  text_en: 'Meeting someone new',
  steps: [
    { unit: unit.id, cando: cd1.id, text_en: 'Greet a neighbour' },
    { unit: unit.id, cando: cd2.id, text_en: 'Say your name' },
    { unit: 'L1-U10', cando: 'cd.L1-U10.1', text_en: 'Introduce yourself for half a minute' },
  ],
};
const run = (ts: number, o: Partial<Extract<EventInput, { type: 'dialogue' }>> = {}): AppEvent =>
  stamp({ type: 'dialogue', dialogue: 'dlg.L0-U01.check', context: 'check', startLevel: 'cued', lowestLevel: 'cued', met: ['greeted', 'gave_name', 'got_name'], completed: true, unseen: true, spoken: false, ...o }, ts);

describe('preset moments (MOT-24, S27)', () => {
  test('the path marks later steps, then first success, then done, and counts done steps', () => {
    expect(momentPath(moment, [unit], [])).toMatchObject({ done: 0, total: 3, steps: [{ state: 'not_yet' }, { state: 'not_yet' }, { state: 'later' }] });
    const once = [run(T0, { spoken: true })];
    expect(momentPath(moment, [unit], once).steps.map((s) => s.state)).toEqual(['first_success', 'first_success', 'later']);
    const twice = [...once, run(T0 + DAY)];
    const p = momentPath(moment, [unit], twice);
    expect(p.steps.map((s) => s.state)).toEqual(['done', 'done', 'later']);
    expect(p.done).toBe(2);
    // An unbuilt unit, or a can-do id the built unit lacks, is "later in the course".
    expect(momentPath(moment, [], twice).steps.every((s) => s.state === 'later')).toBe(true);
  });

  test('the summary names the moment steps that moved up in a session', () => {
    const before = [run(T0, { spoken: true })];
    const after = [...before, run(T0 + DAY)];
    const changed = momentStepsChanged(moment, candoChanges([unit], before, after));
    expect(changed.map((c) => [c.step.text_en, c.status])).toEqual([['Greet a neighbour', 'achieved'], ['Say your name', 'achieved']]);
    expect(momentStepsChanged(moment, [])).toEqual([]);
  });

  test('a picked moment is stored with its words and can-dos; an older hand-picked scene stays valid', () => {
    const e = visionEvent([{ scene: '  tacos at the market ', candos: moment.steps.map((s) => s.cando), moment: moment.id }]);
    expect(e).toEqual({ type: 'plan', visions: [{ scene: 'tacos at the market', candos: [cd1.id, cd2.id, 'cd.L1-U10.1'], moment: 'm.test' }] });
    const legacy = stamp({ type: 'plan', visions: [{ scene: 'ordering tacos', candos: [cd1.id, cd2.id] }] }, T0);
    expect(currentVisions([legacy])).toEqual([{ scene: 'ordering tacos', candos: [cd1.id, cd2.id] }]);
    const latest = stamp(e as EventInput, T0 + 1);
    expect(currentVisions([legacy, latest])[0]?.moment).toBe('m.test');
  });

  test('every course moment has 2 to 6 steps with distinct can-dos, so a pick is always a valid vision', () => {
    const moments = (course as { moments?: Moment[] }).moments ?? [];
    expect(moments.length).toBeGreaterThanOrEqual(10);
    for (const m of moments) {
      expect(m.steps.length, m.id).toBeGreaterThanOrEqual(2);
      expect(m.steps.length, m.id).toBeLessThanOrEqual(6);
      expect(validVision({ scene: m.text_en, candos: m.steps.map((s) => s.cando), moment: m.id }), m.id).toBe(true);
    }
    expect(findMoment(moments, 'm.tacos')?.text_en).toMatch(/tacos/);
    expect(findMoment(moments, undefined)).toBeUndefined();
  });
});
