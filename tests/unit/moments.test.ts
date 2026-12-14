import { describe, expect, test } from 'vitest';
import course from '../../content/course.json';
import type { Moment } from '../../src/content/types';
import { builtSteps, findMoment, mergedPath, momentPath, momentTags, visionMoments } from '../../src/habits/moments';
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

  test('a can-do shared by several course moments has the same text in each', () => {
    const moments = (course as { moments?: Moment[] }).moments ?? [];
    const text = new Map<string, string>();
    for (const m of moments) {
      for (const s of m.steps) {
        expect(text.get(s.cando) ?? s.text_en, `${m.id} ${s.cando}`).toBe(s.text_en);
        text.set(s.cando, s.text_en);
      }
    }
  });
});

describe('several moments (S31)', () => {
  const other: Moment = {
    id: 'm.other',
    text_en: 'Saying hello at work',
    steps: [
      { unit: 'L1-U10', cando: 'cd.L1-U10.2', text_en: 'Say what you do' },
      { unit: unit.id, cando: cd1.id, text_en: 'Greet a neighbour' },
    ],
  };
  const order = [unit.id, 'L1-U10'];
  const picked = () =>
    visionMoments([
      { scene: 'my own words', candos: moment.steps.map((s) => s.cando), moment: moment.id },
      { scene: other.text_en, candos: other.steps.map((s) => s.cando), moment: other.id },
    ], [moment, other], [unit]);

  test('each vision becomes a moment; an older hand-picked scene becomes one built from its can-dos', () => {
    const ms = visionMoments([
      { scene: 'my own words', candos: [], moment: moment.id },
      { scene: 'ordering tacos', candos: [cd1.id, 'cd.L1-U10.1'] },
      { scene: 'gone', candos: [cd1.id, cd2.id], moment: 'm.removed' },
    ], [moment], [unit]);
    expect(ms.map((m) => m.scene)).toEqual(['my own words', 'ordering tacos', 'gone']);
    expect(ms[0]?.steps).toEqual(moment.steps);
    expect(ms[1]?.steps).toEqual([
      { unit: unit.id, cando: cd1.id, text_en: cd1.you_en },
      { unit: 'L1-U10', cando: 'cd.L1-U10.1', text_en: 'cd.L1-U10.1' },
    ]);
    // A moment id the course no longer has falls back to the stored can-dos.
    expect(ms[2]?.steps.map((s) => s.cando)).toEqual([cd1.id, cd2.id]);
  });

  test('the merged path lists a shared step once, in course order, and counts unique steps', () => {
    const p = mergedPath(picked(), [unit], [], order);
    expect(p.steps.map((s) => [s.step.cando, s.shared])).toEqual([
      [cd1.id, 2], [cd2.id, 1], ['cd.L1-U10.1', 1], ['cd.L1-U10.2', 1],
    ]);
    expect(p.total).toBe(4);
    expect(p.moments.map((m) => [m.scene, m.done, m.total])).toEqual([['my own words', 0, 3], ['Saying hello at work', 0, 2]]);
  });

  test('a shared step that is done counts once overall and once in each moment', () => {
    const evs = [run(T0, { spoken: true }), run(T0 + DAY)];
    const p = mergedPath(picked(), [unit], evs, order);
    expect(p.done).toBe(2);
    expect(p.moments.map((m) => m.done)).toEqual([2, 1]);
    expect(p.steps.find((s) => s.step.cando === cd1.id)?.state).toBe('done');
  });

  test('tags say how many picked moments a changed can-do serves', () => {
    const before = [run(T0, { spoken: true })];
    const after = [...before, run(T0 + DAY)];
    const tags = momentTags(picked(), candoChanges([unit], before, after));
    expect([...tags]).toEqual([[cd1.id, 2], [cd2.id, 1]]);
    expect(momentTags([], candoChanges([unit], before, after)).size).toBe(0);
  });

  test('built steps count only can-dos whose unit exists', () => {
    expect(builtSteps(moment, [unit])).toBe(2);
    expect(builtSteps(moment, [])).toBe(0);
  });

  test('up to 3 moments are kept in pick order; an empty pick clears them', () => {
    const v = (id: string) => ({ scene: id, candos: [cd1.id, cd2.id], moment: id });
    const e = visionEvent([v('m.a'), v('m.b'), v('m.c'), v('m.d')]);
    expect(e?.visions.map((x) => x.moment)).toEqual(['m.a', 'm.b', 'm.c']);
    const saved = stamp(e as EventInput, T0);
    expect(currentVisions([saved]).map((x) => x.moment)).toEqual(['m.a', 'm.b', 'm.c']);
    const cleared = stamp(visionEvent([]) as EventInput, T0 + 1);
    expect(visionEvent([])).toEqual({ type: 'plan', visions: [] });
    expect(currentVisions([saved, cleared])).toEqual([]);
    // A plan event without visions (the if-then plan) leaves the moments alone.
    const ifThen = stamp({ type: 'plan', ifThen: { cue: 'coffee', place: 'kitchen', action: 'one exercise' } }, T0 + 2);
    expect(currentVisions([saved, ifThen]).length).toBe(3);
  });
});
