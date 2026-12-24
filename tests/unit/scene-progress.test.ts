import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { lessonScene, nextSession, plan, sessionChoices, planContext, unitDoneEvents, unitProgress } from '../../src/planner';
import { carriedInto, stateFromLog, turnEvent } from '../../src/scene/log';
import { unlockedEpisodes } from '../../src/story/plan';
import { advance, start } from '../../src/scene/engine';
import type { PlayScene } from '../../src/scene/types';
import type { AppEvent, EventInput, Step } from '../../src/store/events';

const real = JSON.parse(readFileSync('content/units/L1-U04.json', 'utf8')) as Unit;
const scene = (n: number, extra: Partial<PlayScene> = {}): PlayScene => ({
  id: `scn.T.${n}`, session: n, title_en: `Scene ${n}`, goal_en: 'Go.', start: 'ask',
  beats: [
    {
      id: 'ask', kind: 'ask', input: 'pick', cue_en: 'Yes or no?', options: ['Sí.', 'No.'], model_es: 'Sí.', targets: [], unclear: 'end',
      expect: [{ patterns: ['sí'], next: 'write', flag: `yes:${n}` }, { patterns: ['no'], next: 'write', flag: `asked:${n}` }],
    },
    { id: 'write', kind: 'note', field: `f${n}`, label_en: 'Write.', answers: ['dos'], targets: [], next: 'map', miss: 'map' },
    { id: 'map', kind: 'place', cue_en: 'Go.', expect: [{ place: 'church', next: 'end', flag: `church:${n}` }, { place: 'fonda', next: 'write' }] },
    { id: 'end', kind: 'end' },
  ],
  ...extra,
});
const unit: Unit = { ...real, play: { scenes: [1, 2, 3, 4, 5].map((n) => scene(n)) } };
const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 15);
let seq = 0;
const at = (e: EventInput, ts: number): AppEvent => ({ id: `e${++seq}`, dev: 'd', seq, ts, day: new Date(ts).toISOString().slice(0, 10), ...e }) as AppEvent;
const finish = (n: number, ts: number) => at({ type: 'step', unit: unit.id, n, activity: `scn.T.${n}`, kind: 'scene', strand: 'output', ms: 1, completed: true, context: 'replay' }, ts);
const steps = (evs: AppEvent[]) => evs.filter((e): e is Step => e.type === 'step');
const next = (evs: AppEvent[], day: string) => nextSession([unit], unitProgress([unit], steps(evs)), day);

describe('a finished scene is a finished lesson', () => {
  test('it completes its session, and the next opens on the normal day', () => {
    const evs = [finish(1, T0)];
    expect(next(evs, '2026-12-01')).toMatchObject({ n: 2, open: false, opensOn: '2026-12-02' });
    expect(next(evs, '2026-12-02')).toMatchObject({ n: 2, open: true });
  });

  test('scenes and classic lessons mix, and the last one opens the check', () => {
    const classic = unitDoneEvents(unit, { sessions: [2, 4], check: false }).map((e, i) => at(e, T0 + DAY + i));
    const evs = [finish(1, T0), ...classic, finish(3, T0 + 2 * DAY), finish(5, T0 + 4 * DAY)];
    const p = unitProgress([unit], steps(evs)).get(unit.id);
    expect([...(p?.completed.keys() ?? [])].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(p?.lastSessionDay).toBe('2026-12-05');
  });

  test('it marks no classic activity as done, and an unfinished scene counts for nothing', () => {
    const left = { ...finish(1, T0), completed: false } as AppEvent;
    expect(unitProgress([unit], steps([left])).get(unit.id)?.completed.size).toBe(0);
    const without: Unit = { ...unit };
    delete without.play;
    expect(unitProgress([without], steps([finish(1, T0)])).get(unit.id)?.completed.size).toBe(0);
  });
});

describe('Today offers the scene first', () => {
  const input = (events: AppEvent[], classic = false) => ({ now: T0, events, units: [unit], ...(classic ? { classic } : {}) });

  test('the lesson is the scene, and the classic lesson is one choice away', () => {
    expect(plan(input([])).steps.map((s) => s.type)).toContain('scene');
    expect(plan(input([], true)).steps.map((s) => s.type)).toContain('unit');
    expect(plan(input([], true)).steps.map((s) => s.type)).not.toContain('scene');
    expect(sessionChoices(planContext(input([])))[0]).toMatchObject({ kind: 'continue', scene: true, title_en: 'Scene 1' });
  });

  test('a classic lesson already begun goes on', () => {
    const first = unitDoneEvents(unit, { sessions: [1], check: false })[0] as EventInput;
    expect(lessonScene({ unit, n: 1 }, [at(first, T0)])).toBeUndefined();
    expect(plan(input([at(first, T0)])).steps.map((s) => s.type)).not.toContain('scene');
  });
});

describe('what a scene remembers of the ones before', () => {
  const [s1, s2, s3] = unit.play!.scenes as [PlayScene, PlayScene, PlayScene];
  const all = unit.play!.scenes;
  const turn = (s: PlayScene, beat: string, type: 'said' | 'wrote' | 'went', text: string) => at(turnEvent(s, beat, { type, text }, true), T0);
  const run = (s: PlayScene, word: string, detail: string) => [turn(s, 'ask', 'said', word), turn(s, 'write', 'wrote', detail), turn(s, 'map', 'went', 'church')];

  test('choices and details carry over, the order of questions does not', () => {
    const evs = [...run(s1, 'Sí', '2'), finish(1, T0), ...run(s2, 'No', '9'), finish(2, T0)];
    const c = carriedInto(s3, all, evs);
    expect(c.facts).toEqual({ f1: '2', f2: '9' });
    expect(c.flags).toEqual(['yes:1', 'ok:f1', 'church:1', 'church:2']);
    expect(start(s3, c).flags).toEqual(c.flags);
  });

  test('the last finished run counts, and an unfinished or missing scene leaves nothing', () => {
    const evs = [...run(s1, 'No', '9'), finish(1, T0), ...run(s1, 'Sí', '2'), finish(1, T0), turn(s1, 'ask', 'said', 'No'), turn(s2, 'ask', 'said', 'Sí')];
    expect(carriedInto(s3, all, evs)).toEqual({ facts: { f1: '2' }, flags: ['yes:1', 'ok:f1', 'church:1'] });
    expect(carriedInto(s1, all, evs)).toEqual({ facts: {}, flags: [] });
  });

  test('a tap on the map is played again after a reload', () => {
    const evs = [turn(s1, 'ask', 'said', 'Sí'), turn(s1, 'write', 'wrote', '2'), turn(s1, 'map', 'went', 'fonda')];
    expect(stateFromLog(s1, evs)).toMatchObject({ at: 'write', facts: { f1: '2' } });
    const s = { ...start(s1), at: 'map' };
    expect(advance(s1, s, { type: 'went', text: 'university' })).toBe(s);
  });

  test('a scene left half-way goes on after an update that adds narration (S65)', () => {
    const sign = (JSON.parse(readFileSync('content/units/L0-U01.json', 'utf8')) as Unit).play!.scenes[0] as PlayScene;
    const after = sign.beats.find((b) => b.id === 'puts-down') as Extract<PlayScene['beats'][number], { kind: 'tell' }>;
    const before = JSON.parse(JSON.stringify({ ...sign, beats: sign.beats.filter((b) => b !== after) }).replaceAll('"puts-down"', `"${after.next}"`)) as PlayScene;
    const said = [['greet', 'Hola'], ['is-you', 'Sí, soy yo'], ['say-name', 'Me llamo Sam'], ['say-glad', 'Mucho gusto'], ['agree', 'Sí, doña Lupe'], ['stop', '¡No, señor!'], ['say-two', 'Uno, dos']] as const;
    const evs = said.map(([beat, text]) => turn(before, beat, 'said', text));
    const o = { name: 'Sam' };
    expect(stateFromLog(before, evs, o).at).toBe('two-ok');
    expect(stateFromLog(sign, evs, o).at).toBe('two-ok');
    expect(stateFromLog(sign, evs.slice(0, -1), o).at).toBe('puts-down');
  });
});

describe('what a unit remembers of the units before (S52)', () => {
  const T = (id: string, scenes: PlayScene[], remembers: string[]): Unit => ({ ...real, id, play: { scenes, remembers } });
  const ask = (id: string, session: number, flag: string): PlayScene => ({
    id, session, title_en: 'T', goal_en: 'G', start: 'ask',
    beats: [
      { id: 'ask', kind: 'ask', input: 'pick', cue_en: '?', options: ['Sí.', 'No.'], model_es: 'Sí.', targets: [], unclear: 'end', expect: [{ patterns: ['sí'], next: 'end', flag: `${flag}:yes` }, { patterns: ['no'], next: 'end', flag: `${flag}:no` }] },
      { id: 'end', kind: 'end' },
    ],
  });
  const a = T('A', [ask('scn.A.1', 1, 'man'), ask('scn.A.2', 2, 'small')], ['man:yes', 'man:no']);
  const b = T('B', [ask('scn.B.1', 1, 'keys')], ['keys:yes', 'keys:no']);
  const c = T('C', [ask('scn.C.1', 1, 'here')], []);
  const target = c.play!.scenes[0] as PlayScene;
  const play = (s: PlayScene, text: string, u: Unit) => [
    at(turnEvent(s, 'ask', { type: 'said', text }, true), T0),
    at({ type: 'step', unit: u.id, n: s.session, activity: s.id, kind: 'scene', strand: 'output', ms: 1, completed: true, context: 'replay' }, T0),
  ];
  const into = (evs: AppEvent[]) => carriedInto(target, c.play!.scenes, evs, {}, [a, b]).flags;
  const [a1, a2] = a.play!.scenes as [PlayScene, PlayScene];
  const b1 = b.play!.scenes[0] as PlayScene;

  test('declared choices of every earlier unit come back; the rest ends with its unit', () => {
    expect(into([...play(a1, 'Sí', a), ...play(a2, 'No', a), ...play(b1, 'No', b)])).toEqual(['man:yes', 'keys:no']);
  });

  test('a unit skipped or taken as a classic lesson leaves nothing, and does not stand in the way', () => {
    expect(into([])).toEqual([]);
    expect(into(play(b1, 'Sí', b))).toEqual(['keys:yes']);
    const classic = unitDoneEvents(a).map((e) => at(e, T0));
    expect(into([...classic, ...play(b1, 'Sí', b)])).toEqual(['keys:yes']);
  });

  test('played twice, the last finished run counts, also when the log comes back in another order of units', () => {
    const evs = [...play(a1, 'Sí', a), ...play(b1, 'No', b), ...play(a1, 'No', a)];
    expect(into(evs)).toEqual(['man:no', 'keys:no']);
    expect(into(JSON.parse(JSON.stringify(evs)) as AppEvent[])).toEqual(['man:no', 'keys:no']);
  });
});

describe('the episode of a unit played as scenes', () => {
  test('it opens as extra listening once every session is done, however each was done', () => {
    const scenesDone = [1, 2, 3, 4, 5].map((n) => finish(n, T0));
    expect(unlockedEpisodes([unit], scenesDone.slice(0, 4))).toEqual([]);
    expect(unlockedEpisodes([unit], scenesDone)).toEqual([unit]);
    const classic = unitDoneEvents(unit, { sessions: [2, 3, 4, 5], check: false }).map((e) => at(e, T0));
    expect(unlockedEpisodes([unit], [finish(1, T0), ...classic])).toEqual([unit]);
  });
});
