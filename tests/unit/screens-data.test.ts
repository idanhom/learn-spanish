/** S75: a measure or a practice section shows once it holds something, and Practice offers finished scenes again. */
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { measuresWithData } from '../../src/learner';
import { scenesEndAt, scenesPlayed } from '../../src/planner';
import type { PlayScene } from '../../src/scene/types';
import type { EventInput } from '../../src/store/events';
import { review, stamp } from './helpers/logs';
import { T0, fixtureUnit } from './helpers/planner';

describe('measures on Me', () => {
  test('none for a new learner', () => {
    expect(measuresWithData([])).toEqual([]);
  });

  test('each appears with its first piece of data', () => {
    const met = stamp({ type: 'exposure', items: ['lx.hola'], source: 'intro', ref: 'a' }, T0);
    expect(measuresWithData([met])).toEqual(['words']);
    const answered = stamp(review(['lx.hola:audio_meaning'], 3), T0 + 1);
    expect(measuresWithData([met, answered])).toEqual(['skills', 'words']);
    const forecast = stamp(review(['lx.hola:audio_meaning'], 3, { r: 0.9 }), T0 + 2);
    const grammar = stamp(review(['gr.ser:practice'], 3), T0 + 3);
    const step = stamp({ type: 'step', unit: 'L0-U01', n: 1, activity: 'a', kind: 'words', strand: 'input', ms: 1, completed: true, context: 'unit' }, T0 + 4);
    const check = stamp({ type: 'step', unit: 'L0-U01', activity: 'check.L0-U01', kind: 'check', strand: 'output', ms: 1, completed: true, context: 'check' }, T0 + 5);
    const spoke = stamp({ type: 'production', item: 'it.1', mode: 'spoken', self: null, rehearsal: false, free: false, mic: false }, T0 + 6);
    expect(measuresWithData([met, answered, forecast])).toEqual(['skills', 'words', 'memory']);
    expect(measuresWithData([met, answered, forecast, grammar, step, check, spoke])).toEqual(['skills', 'words', 'grammar', 'memory', 'time', 'checks', 'speaking']);
  });

  test('a step left unfinished and a typed production add nothing', () => {
    const open = stamp({ type: 'step', unit: 'L0-U01', n: 1, activity: 'a', kind: 'words', strand: 'input', ms: 1, completed: false, context: 'unit' }, T0);
    const typed = stamp({ type: 'production', item: 'it.1', mode: 'typed', self: null, rehearsal: false, free: false, mic: false }, T0 + 1);
    expect(measuresWithData([open, typed])).toEqual([]);
  });
});

describe('scenes on Practice', () => {
  const scene = (n: number): PlayScene => ({ id: `scn.T.${n}`, session: n, title_en: `Scene ${n}`, goal_en: 'Go.', start: 'e', beats: [{ id: 'e', kind: 'end' }] });
  const unit = { ...fixtureUnit, play: { scenes: [scene(1), scene(2), scene(3)] } } as Unit;
  const played = (n: number, completed = true) => stamp({
    type: 'step', unit: unit.id, n, activity: `scn.T.${n}`, kind: 'scene', strand: 'output', ms: 1, completed, context: 'replay',
  } as EventInput, T0 + n);

  test('the finished scenes in course order, each once', () => {
    expect(scenesPlayed([unit], [played(2), played(1), played(1), played(3, false)]).map((x) => x.scene.id)).toEqual(['scn.T.1', 'scn.T.2']);
    expect(scenesPlayed([fixtureUnit], [played(1)])).toEqual([]);
    expect(scenesPlayed([unit], [])).toEqual([]);
  });
});

describe('the first unit without scenes', () => {
  const scene = { id: 'scn.A.1', session: 1, title_en: 'One', goal_en: '', start: 'end', beats: [{ id: 'end', kind: 'end' }] } as unknown as PlayScene;
  const a = { ...fixtureUnit, id: 'A', play: { scenes: [scene] } } as unknown as Unit;
  const b = { ...fixtureUnit, id: 'B' } as unknown as Unit;
  const c = { ...fixtureUnit, id: 'C' } as unknown as Unit;

  test('is the one right after a unit that has them', () => {
    expect(scenesEndAt([a, b, c], b)).toBe(true);
    expect(scenesEndAt([a, b, c], c)).toBe(false);
    expect(scenesEndAt([a, b, c], a)).toBe(false);
  });

  test('a course without scenes says nothing', () => {
    expect(scenesEndAt([b, c], b)).toBe(false);
    expect(scenesEndAt([b, c], c)).toBe(false);
  });
});
