/**
 * A scene in the event log, with no event type of its own: what the learner said or wrote is a `turn` whose
 * `dialogue` is the scene id and whose `node` is the beat. `stateFromLog` plays those turns again after a reload.
 * Beats that wait for no words (lines, cards, items) are passed on the way to the next logged turn.
 */
import type { MatchOptions } from '../dialogue/match';
import type { AppEvent, EventInput } from '../store/events';
import { advance, beatOf, start } from './engine';
import type { Move, PlayScene, SceneState } from './types';

export function turnEvent(scene: PlayScene, beat: string, move: Extract<Move, { text: string }>, picked: boolean): EventInput {
  return {
    type: 'turn', dialogue: scene.id, node: beat, level: picked ? 'scripted' : 'free', input: picked ? 'choice' : 'typed', text: move.text,
    intent: move.type, attempt: 1,
  };
}

/** Turns of the run in progress: those after the scene was last finished. */
function openTurns(scene: PlayScene, events: readonly AppEvent[]) {
  let last = events.length - 1;
  for (; last >= 0; last--) {
    const e = events[last];
    if (e?.type === 'step' && e.completed && e.activity === scene.id) break;
  }
  return events.slice(last + 1).flatMap((e) => (e.type === 'turn' && e.dialogue === scene.id ? [e] : []));
}

export function stateFromLog(scene: PlayScene, events: readonly AppEvent[], o: MatchOptions = {}): SceneState {
  let s = start(scene);
  for (const e of openTurns(scene, events)) {
    let at = s;
    for (let n = 0; n < scene.beats.length && at.at !== e.node; n++) {
      const kind = beatOf(scene, at.at).kind;
      at = advance(scene, at, kind === 'item' ? { type: 'result', correct: true } : { type: 'done' }, o);
    }
    if (at.at !== e.node) break;
    s = advance(scene, at, { type: e.intent === 'wrote' ? 'wrote' : 'said', text: e.text ?? '' }, o);
  }
  return s;
}
