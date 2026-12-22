/**
 * A scene in the event log, with no event type of its own: what the learner said or wrote is a `turn` whose
 * `dialogue` is the scene id and whose `node` is the beat. `stateFromLog` plays those turns again after a reload.
 * Beats that wait for no words (lines, cards, items) are passed on the way to the next logged turn.
 */
import type { MatchOptions } from '../dialogue/match';
import type { AppEvent, EventInput, Turn } from '../store/events';
import { advance, beatOf, start } from './engine';
import type { Move, PlayScene, SceneState } from './types';

export type Carried = Pick<SceneState, 'facts' | 'flags'>;

export function turnEvent(scene: PlayScene, beat: string, move: Extract<Move, { text: string }>, picked: boolean): EventInput {
  return {
    type: 'turn', dialogue: scene.id, node: beat, level: picked ? 'scripted' : 'free', input: picked ? 'choice' : 'typed', text: move.text,
    intent: move.type, attempt: 1,
  };
}

/** The scene's turns by run: every finished run, then the open one (perhaps empty). */
function runs(scene: PlayScene, events: readonly AppEvent[]): { done: Turn[][]; open: Turn[] } {
  const done: Turn[][] = [];
  let open: Turn[] = [];
  for (const e of events) {
    if (e.type === 'turn' && e.dialogue === scene.id) open.push(e);
    else if (e.type === 'step' && e.completed && e.activity === scene.id) {
      done.push(open);
      open = [];
    }
  }
  return { done, open };
}

/** Past the beats that wait for no words, as far as `until` (or the next beat that waits). */
function pass(scene: PlayScene, s: SceneState, until: string | undefined, o: MatchOptions): SceneState {
  let at = s;
  for (let n = 0; n < scene.beats.length && at.at !== until; n++) {
    const kind = beatOf(scene, at.at).kind;
    const next = advance(scene, at, kind === 'item' ? { type: 'result', correct: true } : { type: 'done' }, o);
    if (next === at) break;
    at = next;
  }
  return at;
}

const MOVES = ['said', 'wrote', 'went'] as const;

function replay(scene: PlayScene, turns: readonly Turn[], carried: Carried, o: MatchOptions): SceneState {
  let s = start(scene, carried);
  for (const e of turns) {
    const at = pass(scene, s, e.node, o);
    if (at.at !== e.node) break;
    s = advance(scene, at, { type: MOVES.find((m) => m === e.intent) ?? 'said', text: e.text ?? '' }, o);
  }
  return s;
}

/**
 * What the unit's earlier scenes left behind, from the last finished run of each: the details written down and the
 * choices made. A scene never finished leaves nothing, so every fork on its flags needs a neutral way.
 */
export function carriedInto(scene: PlayScene, scenes: readonly PlayScene[], events: readonly AppEvent[], o: MatchOptions = {}): Carried {
  let c: Carried = { facts: {}, flags: [] };
  for (const s of scenes) {
    if (s.session >= scene.session) continue;
    const last = runs(s, events).done.at(-1);
    if (!last) continue;
    const end = pass(s, replay(s, last, c, o), undefined, o);
    c = { facts: end.facts, flags: end.flags };
  }
  // The order of questions belongs to one scene only.
  return { ...c, flags: c.flags.filter((f) => !f.startsWith('asked:')) };
}

export const stateFromLog = (scene: PlayScene, events: readonly AppEvent[], o: MatchOptions = {}, carried: Carried = { facts: {}, flags: [] }): SceneState =>
  replay(scene, runs(scene, events).open, carried, o);
