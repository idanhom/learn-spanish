/**
 * The scene engine: pure, no DOM. `advance` takes the learner's move at the current beat and gives the next state;
 * forks resolve at once, so the current beat is always one to show. A written detail sets the flag `ok:<field>`
 * when it is right and clears it when it is wrong. `resume` replays logged moves, so a reload loses nothing.
 */
import { fold, normalize } from '../checker/normalize';
import { matchesAny, type MatchOptions } from '../dialogue/match';
import { isNumberWord } from '../dialogue/numbers';
import type { AskBeat, Beat, Move, NoteBeat, PlayScene, SceneState } from './types';

export const okFlag = (field: string): string => `ok:${field}`;

const wordsOf = (text: string): string[] => fold(normalize(text)).match(/[a-zñ]+/g) ?? [];

/**
 * A detail that is a number, written down together with another number (S84): "cincuenta sesenta" where the line
 * said both and one of them stands. An accepted answer is found anywhere in the text, so without this the learner
 * who writes every number heard is right without knowing which one it was.
 */
export function hedgedNumber(answers: readonly string[], text: string): boolean {
  const own = new Set(answers.flatMap(wordsOf));
  if (![...own].some(isNumberWord)) return false;
  return wordsOf(text).some((w) => isNumberWord(w) && !own.has(w));
}

/**
 * The answer of a typed or picked turn that the text matches: the first entry in file order. An entry whose wordings
 * name a number is not matched by a text that holds another number as well (S84 for typed turns): "trece treinta" at
 * a price of thirty is every number heard, not the price. Every reader of a turn's answers goes through here, so the
 * reply, the grade, the mark and the flag agree. An entry marked `unbroken` is a denial: punctuation between its
 * words means the learner said something else (S87). An entry reached only by forgiving a typo gives way to one that
 * matches at least as many words exactly (S91): "me encanta" is no slip for "me encantan" where both are listed.
 */
export function hitOf(b: AskBeat, text: string, o: MatchOptions = {}): AskBeat['expect'][number] | undefined {
  /** How many words of the text the entry's longest match takes; 0 when it does not match. */
  const taken = (e: AskBeat['expect'][number], m: MatchOptions): number => {
    if (hedgedNumber(e.patterns, text)) return 0;
    const hits = e.patterns.map((p) => matchesAny([p], text, e.unbroken ? { ...m, unbroken: true } : m));
    return Math.max(0, ...hits.map((h) => (h ? h.end - h.start : 0)));
  };
  const first = b.expect.find((e) => taken(e, o) > 0);
  if (!first || !o.lexicon) return first;
  // S91: without the lexicon no typo is forgiven, so what matches then is exact.
  const exact = { ...o, lexicon: undefined };
  if (taken(first, exact) > 0) return first;
  const words = taken(first, o);
  return b.expect.find((e) => taken(e, exact) >= words) ?? first;
}

export function beatOf(scene: PlayScene, id: string): Beat {
  const b = scene.beats.find((x) => x.id === id);
  if (!b) throw new Error(`${scene.id} has no beat "${id}"`);
  return b;
}

/** Follow forks from `at` to the next beat that is shown. */
function settle(scene: PlayScene, s: SceneState): SceneState {
  let state = s;
  for (let n = 0; n <= scene.beats.length; n++) {
    const b = beatOf(scene, state.at);
    if (b.kind !== 'fork') return state;
    state = { ...state, at: state.flags.includes(b.flag) ? b.yes : b.no, path: [...state.path, b.id] };
  }
  throw new Error(`${scene.id} has a loop of forks at "${s.at}"`);
}

/** `carried`: facts and flags from the scenes before. */
export function start(scene: PlayScene, carried: Partial<Pick<SceneState, 'facts' | 'flags'>> = {}): SceneState {
  return settle(scene, { at: scene.start, facts: { ...carried.facts }, flags: [...(carried.flags ?? [])], path: [] });
}

const withFlag = (flags: readonly string[], flag: string, on: boolean): string[] =>
  on ? [...new Set([...flags, flag])] : flags.filter((f) => f !== flag);

/** The learner's move at the current beat. A move that does not fit the beat changes nothing. */
export function advance(scene: PlayScene, s: SceneState, move: Move, o: MatchOptions = {}): SceneState {
  const b = beatOf(scene, s.at);
  const go = (next: string, change: Partial<SceneState> = {}) => settle(scene, { ...s, said: undefined, ...change, at: next, path: [...s.path, b.id] });
  switch (b.kind) {
    case 'line':
    case 'tell':
    case 'words':
    case 'grammar':
      return move.type === 'done' ? go(b.next) : s;
    case 'item':
      if (move.type !== 'result') return s;
      return go(move.correct ? b.next : (b.miss ?? b.next), b.fact ? { facts: { ...s.facts, [b.fact.field]: b.fact.value } } : {});
    case 'ask': {
      if (move.type !== 'said') return s;
      const hit = hitOf(b, move.text, o);
      const said = { beat: b.id, text: move.text.trim() };
      return hit ? go(hit.next, hit.flag ? { said, flags: withFlag(s.flags, hit.flag, true) } : { said }) : go(b.unclear, { said });
    }
    case 'note': {
      if (move.type !== 'wrote') return s;
      const right = matchesAny(b.answers, move.text, o) !== null && !hedgedNumber(b.answers, move.text);
      return go(right ? b.next : b.miss, {
        facts: { ...s.facts, [b.field]: move.text.trim() }, flags: withFlag(s.flags, okFlag(b.field), right),
      });
    }
    case 'place': {
      if (move.type !== 'went') return s;
      const hit = b.expect.find((e) => e.place === move.text);
      return hit ? go(hit.next, hit.flag ? { flags: withFlag(s.flags, hit.flag, true) } : {}) : s;
    }
    default:
      return s;
  }
}

/** The words a typed answer is evidence for: those of the answer it matched, else the beat's. */
export function targetsOf(b: AskBeat | NoteBeat, text: string, o: MatchOptions = {}): string[] {
  return (b.kind === 'ask' ? hitOf(b, text, o)?.targets : undefined) ?? b.targets;
}

export const finished = (scene: PlayScene, s: SceneState): boolean => beatOf(scene, s.at).kind === 'end';

/** The state after the logged moves of this scene; it stops at the first move that no longer fits the beat. */
export function resume(scene: PlayScene, moves: readonly { beat: string; move: Move }[], carried: Parameters<typeof start>[1] = {}, o: MatchOptions = {}): SceneState {
  let s = start(scene, carried);
  for (const m of moves) {
    if (m.beat !== s.at) break;
    const next = advance(scene, s, m.move, o);
    if (next === s) break;
    s = next;
  }
  return s;
}
