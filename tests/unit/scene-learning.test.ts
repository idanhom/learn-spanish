/**
 * S48: the scenes teach what the classic sessions teach. Every word is recalled from memory at least 3 times over the
 * unit, in at least 2 scenes, on every way through (repeats after a mistake do not count, nor do right answers in
 * other words), and at most 3 new words
 * come before the learner uses them.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { advance, beatOf, okFlag, start, targetsOf } from '../../src/scene/engine';
import type { Beat, Move, PlayScene, SceneState } from '../../src/scene/types';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
/** The exercises that ask for Spanish from memory; a tapped or heard one is recognition. */
const RECALL_ITEMS = ['cloze', 'produce', 'build', 'dictation'];

/** What a beat asks the learner to recall: typed answers, written details and gaps; never a picked line. */
const recalls = (b: Beat, m: Move): string[] =>
  b.kind === 'item' ? (RECALL_ITEMS.includes(b.item.type) ? (b.item.targets ?? []) : []) : 'text' in m && (b.kind === 'note' || (b.kind === 'ask' && b.input === 'type')) ? targetsOf(b, m.text) : [];

const fill = (p: string) => p.replace('{a}', 'la cocina').replace('{b}', 'es muy');

/** The good moves at a beat, in the words hoped for: no detour through a misunderstanding. */
function good(b: Beat, scene: PlayScene): Move[] {
  if (b.kind === 'item') return [{ type: 'result', correct: true }];
  if (b.kind === 'note') return [{ type: 'wrote', text: b.answers[0] as string }];
  if (b.kind === 'place') return b.expect.map((e) => ({ type: 'went', text: e.place }));
  if (b.kind === 'ask') {
    const from = { ...start(scene), at: b.id };
    return b.expect.filter((e) => !e.also).map((e): Move => ({ type: 'said', text: fill(e.patterns[0] as string) })).filter((m) => b.input === 'pick' || advance(scene, from, m).at !== b.unclear);
  }
  return [{ type: 'done' }];
}

/** The good moves at a beat with the words each recalls; worked out once, since every word asks for them again. */
const known = new Map<Beat, { move: Move; recalled: string[] }[]>();
function ways(b: Beat, scene: PlayScene) {
  const w = known.get(b) ?? good(b, scene).map((move) => ({ move, recalled: recalls(b, move) }));
  known.set(b, w);
  return w;
}

/** For each word, the fewest beats that recall it on any way to the end. */
function fewest(scene: PlayScene, word: string, carried: string[]): number {
  const best = new Map<string, number>();
  let min = Infinity;
  const todo: [SceneState, number][] = [[start(scene, { flags: carried }), 0]];
  while (todo.length) {
    todo.sort((a, b) => b[1] - a[1]);
    const [s, n] = todo.pop() as [SceneState, number];
    const k = `${s.at}|${[...s.flags].sort().join()}`;
    if ((best.get(k) ?? Infinity) <= n) continue;
    best.set(k, n);
    const b = beatOf(scene, s.at);
    if (b.kind === 'end') {
      min = Math.min(min, n);
      continue;
    }
    for (const { move, recalled } of ways(b, scene)) todo.push([advance(scene, s, move), n + (recalled.includes(word) ? 1 : 0)]);
  }
  return min;
}

/** The remembered choices that change this scene's way: only a fork reads what an earlier unit left. */
const read = (scene: PlayScene, remembered: string[]) => remembered.filter((f) => scene.beats.some((b) => b.kind === 'fork' && b.flag === f));

describe.each(units.filter((u) => u.play).map((u) => [u.id, u] as const))('the scenes teach %s', (_, unit) => {
  const scenes = unit.play?.scenes ?? [];
  const remembered = units.slice(0, units.indexOf(unit)).flatMap((u) => u.play?.remembers ?? []);
  const words = unit.lexicon.map((l) => l.id);
  const grammar = unit.grammar.map((g) => g.id);

  test('every session has a scene, and every word and grammar note is taught in its own', () => {
    expect(scenes.map((s) => s.session)).toEqual(unit.sessions.map((s) => s.n));
    for (const s of scenes) {
      const own = s.beats.flatMap((b) => (b.kind === 'grammar' ? [b.grammar] : []));
      expect(own, s.id).toEqual(unit.grammar.filter((g) => g.session === s.session).map((g) => g.id));
    }
  });

  test('no more than 3 new words at a time', () => {
    for (const s of scenes) for (const b of s.beats) if (b.kind === 'words') expect(b.words.length, `${s.id} ${b.id}`).toBeLessThanOrEqual(3);
  });

  test('each word is recalled at least 3 times, in at least 2 scenes', () => {
    const thin: string[] = [];
    for (const w of [...words, ...grammar]) {
      const per = scenes.map((s) => Math.min(...[[], ...read(s, remembered).map((f) => [f])].map((carried) => fewest(s, w, carried))));
      const total = per.reduce((a, b) => a + b, 0);
      if (total < 3 || per.filter((n) => n > 0).length < 2) thin.push(`${w} ${per.join(' ')}`);
    }
    expect(thin).toEqual([]);
  });

  test('each model answer gets the reply for a good answer', () => {
    const odd = scenes.flatMap((s) => s.beats.flatMap((b) => {
      if (b.kind !== 'ask' || b.input !== 'type') return [];
      const reply = advance(s, { ...start(s), at: b.id }, { type: 'said', text: b.model_es });
      const hoped = b.expect.filter((e) => !e.also).map((e) => advance(s, { ...start(s), at: b.id }, { type: 'said', text: fill(e.patterns[0] as string) }).at);
      return hoped.includes(reply.at) && targetsOf(b, b.model_es).length > 0 ? [] : [`${s.id} ${b.id} ${reply.at}`];
    }));
    expect(odd).toEqual([]);
  });

  test('a scene can be played whatever was chosen before', () => {
    const flags = scenes.flatMap((s) => s.beats.flatMap((b) => ('expect' in b ? b.expect.flatMap((e) => e.flag ?? []) : b.kind === 'note' ? [okFlag(b.field)] : [])));
    for (const s of scenes) for (const f of new Set([...remembered, ...flags.filter((x) => !x.startsWith('asked:'))])) expect(fewest(s, 'none', [f]), `${s.id} ${f}`).toBe(0);
  });
});
