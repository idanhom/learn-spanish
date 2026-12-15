/**
 * Support for a learner turn (SPK-17, mechanics "Support levels"). Scripted: the turn's `support.scripted` lines
 * plus up to 2 distractors taken from other learner turns of the same dialogue that match none of this turn's
 * patterns. Cued: `support.cued` keywords as chips above a typed field. Free: a typed field. `{name}` is filled with
 * the learner's name (default Sam, the story's name for the learner).
 */
import { LEARNER_NAME_DEFAULT, SCRIPTED_DISTRACTORS } from '../config';
import { seededRng, shuffle } from '../core/rng';
import type { CheckerLexicon } from '../checker/lexicon';
import type { Dialogue, DialogueNode, Unit } from '../content/types';
import type { DialogueRun, Level } from '../store/events';
import { matchesAny } from './match';

export const fillName = (text: string, name: string | undefined): string =>
  text.replace(/\{name\}/g, name && name.trim() ? name.trim() : LEARNER_NAME_DEFAULT);

/** True when any learner line, partner line or model in the dialogue shows the learner's name. */
export function usesName(d: Dialogue): boolean {
  return d.nodes.some((n) => [n.es, n.model_es, ...(n.support?.scripted ?? [])].some((t) => t?.includes('{name}')));
}

export function turnPatterns(node: DialogueNode): string[] {
  return (node.expect ?? []).flatMap((e) => e.patterns);
}

export interface ScriptedOption {
  text: string;
  /** A line from another turn that this turn does not accept */
  distractor: boolean;
}

export function scriptedOptions(
  d: Dialogue, node: DialogueNode, o: { name?: string | undefined; seed: string; lexicon?: CheckerLexicon | undefined },
): ScriptedOption[] {
  const own = (node.support?.scripted ?? []).map((t) => fillName(t, o.name));
  const patterns = turnPatterns(node);
  const others = d.nodes
    .filter((n) => n.learner && n.id !== node.id)
    .flatMap((n) => n.support?.scripted ?? [])
    .map((t) => fillName(t, o.name))
    .filter((t, i, a) => a.indexOf(t) === i && !own.includes(t))
    .filter((t) => !matchesAny(patterns, t, { lexicon: o.lexicon, name: o.name }));
  const rng = seededRng(`${o.seed}:${d.id}:${node.id}`);
  const distractors = shuffle(others, rng).slice(0, SCRIPTED_DISTRACTORS);
  return shuffle([...own.map((text) => ({ text, distractor: false })), ...distractors.map((text) => ({ text, distractor: true }))], rng);
}

/**
 * The place shown with a conversation (SPK-21): the unit's setting, on the unit's anchor task only. A unit's other
 * conversations may happen elsewhere (a knock at the door at night, the morning after), and dialogues carry no
 * setting of their own, so they show none rather than the wrong one.
 */
export function settingFor<S extends { id: string }>(unit: Pick<Unit, 'setting' | 'anchor_task'>, dialogue: string, settings: readonly S[]): S | undefined {
  return dialogue === unit.anchor_task.dialogue ? settings.find((s) => s.id === unit.setting) : undefined;
}

/**
 * Whether a turn shows "Hints and options cost nothing": true with keywords or no hints in practice. Not with the
 * ready-made lines (there is nothing lower), and not in a check run, where showing hints makes the run practice.
 */
export function stepDownNote(level: Level, context: DialogueRun['context']): boolean {
  return level !== 'scripted' && context !== 'check';
}

export function cuedChips(node: DialogueNode): string[] {
  return node.support?.cued ?? [];
}

/**
 * Whether a run shows the partner's text from the start (S13): always in practice, "Run it again" included; off
 * only in the first run of a check, which passes `captions: false`. An errand conversation never shows it from the
 * start, in a lesson, in "Run it again" or in a redo: its facts are to be heard, and "Show text" brings the text
 * back for that run (S43).
 */
export function runCaptions(captions: boolean | undefined, rerun: boolean, errand = false): boolean {
  if (errand) return false;
  return captions !== false || rerun;
}
