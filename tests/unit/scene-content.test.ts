import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { advance, beatOf, start } from '../../src/scene/engine';
import { stateFromLog, turnEvent } from '../../src/scene/log';
import type { Beat, Move, SceneState } from '../../src/scene/types';
import type { AppEvent } from '../../src/store/events';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const played = units.filter((u) => u.play);

/** Every move worth trying at a beat: each line on offer, each thing understood, a detail right and wrong, nonsense. */
function moves(b: Beat): Move[] {
  switch (b.kind) {
    case 'item':
      return [{ type: 'result', correct: true }, { type: 'result', correct: false }];
    case 'ask':
      return b.options
        ? b.options.map((text) => ({ type: 'said', text }))
        : [...b.expect.map((e) => ({ type: 'said' as const, text: (e.patterns[0] as string).replace('{a}', 'la cocina').replace('{b}', 'es muy') })), { type: 'said', text: 'zzz' }];
    case 'note':
      return [{ type: 'wrote', text: b.answers[0] as string }, { type: 'wrote', text: 'zzz' }]; // no number: '99' is read as "noventa y nueve", which holds the answer "nueve"
    case 'place':
      return b.expect.map((e) => ({ type: 'went', text: e.place }));
    default:
      return [{ type: 'done' }];
  }
}
const stateKey = (s: SceneState) => JSON.stringify([s.at, [...s.flags].sort(), Object.keys(s.facts).sort()]);

test('there are units with scenes', () => expect(played.length).toBeGreaterThan(0));

describe.each(played.flatMap((u) => (u.play?.scenes ?? []).map((s) => [s.id, s, u] as const)))('%s', (_, scene, unit) => {
  const scenes = unit.play?.scenes ?? [];
  // All states the learner can reach, with the states each leads to.
  const edges = new Map<string, string[]>();
  const states = new Map<string, SceneState>();
  const visited = new Set<string>();
  // Alone, and after each choice an earlier scene can leave behind.
  const before = scenes.filter((x) => x.session < scene.session)
    .flatMap((x) => x.beats.flatMap((b) => ('expect' in b ? b.expect.flatMap((e) => e.flag ?? []) : [])))
    .filter((f) => !f.startsWith('asked:'));
  // And after each choice the units before remember (S52).
  before.push(...units.slice(0, units.indexOf(unit)).flatMap((u) => u.play?.remembers ?? []));
  const open = [start(scene), ...[...new Set(before)].map((f) => start(scene, { flags: [f] }))];
  while (open.length) {
    const s = open.pop() as SceneState;
    for (const id of [s.at, ...s.path]) visited.add(id);
    const k = stateKey(s);
    if (states.has(k)) continue;
    states.set(k, s);
    const b = beatOf(scene, s.at);
    const next = b.kind === 'end' ? [] : moves(b).map((m) => advance(scene, s, m));
    edges.set(k, next.map(stateKey));
    open.push(...next);
  }
  const isEnd = (k: string) => beatOf(scene, (states.get(k) as SceneState).at).kind === 'end';

  test('every beat can be reached, and every state can still reach the end', () => {
    expect(scene.beats.filter((b) => !visited.has(b.id)).map((b) => b.id)).toEqual([]);
    const good = new Set([...states.keys()].filter(isEnd));
    let grew = true;
    while (grew) {
      grew = false;
      for (const [k, to] of edges) {
        if (good.has(k) || !to.some((x) => good.has(x))) continue;
        good.add(k);
        grew = true;
      }
    }
    expect([...states.keys()].filter((k) => !good.has(k))).toEqual([]);
  });

  test('no way to the end skips a new word of the session', () => {
    const own = unit.lexicon.filter((l) => l.session === scene.session).map((l) => l.id).sort();
    const cards = scene.beats.flatMap((b) => (b.kind === 'words' ? [b] : []));
    expect(cards.flatMap((b) => b.words).sort()).toEqual(own);
    // Take one card beat away at a time: the end must then be out of reach.
    for (const card of cards) {
      const reach = new Set<string>();
      const todo = [stateKey(start(scene))];
      while (todo.length) {
        const k = todo.pop() as string;
        if (reach.has(k) || states.get(k)?.at === card.id) continue;
        reach.add(k);
        todo.push(...(edges.get(k) ?? []));
      }
      expect([...reach].some(isEnd), card.id).toBe(false);
    }
  });

  test('each line on offer gets its own reply, and each model is understood', () => {
    for (const b of scene.beats) {
      if (b.kind !== 'ask') continue;
      const reply = (text: string) => advance(scene, { ...start(scene), at: b.id }, { type: 'said', text }).at;
      if (b.options) expect(new Set(b.options.map(reply)).size, b.id).toBe(b.options.length);
      else expect(reply(b.model_es), b.id).not.toBe(b.unclear);
    }
  });

  test('a reload finds the scene where it was, and a finished scene starts afresh', () => {
    let s = start(scene);
    const log: AppEvent[] = [];
    for (let n = 0; n < 200 && beatOf(scene, s.at).kind !== 'end'; n++) {
      const b = beatOf(scene, s.at);
      // A question that comes back gets the next thing to try.
      const tries = moves(b);
      const m = tries[s.path.filter((id) => id === b.id).length % tries.length] as Move;
      s = advance(scene, s, m);
      if (!('text' in m)) continue;
      log.push(turnEvent(scene, b.id, m, false) as AppEvent);
      expect(stateFromLog(scene, log)).toEqual(s);
    }
    expect(beatOf(scene, s.at).kind).toBe('end');
    log.push({ type: 'step', activity: scene.id, completed: true } as AppEvent);
    expect(stateFromLog(scene, log)).toEqual(start(scene));
  });
});
