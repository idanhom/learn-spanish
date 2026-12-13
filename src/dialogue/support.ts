/**
 * Support for a learner turn (SPK-17, mechanics "Support levels"). Scripted: the turn's `support.scripted` lines
 * plus up to 2 distractors taken from other learner turns of the same dialogue that match none of this turn's
 * patterns. Cued: `support.cued` keywords as chips above a typed field. Free: a typed field. `{name}` is filled with
 * the learner's name (default Sam, the story's name for the learner).
 */
import { LEARNER_NAME_DEFAULT, SCRIPTED_DISTRACTORS } from '../config';
import { seededRng, shuffle } from '../core/rng';
import type { CheckerLexicon } from '../checker/lexicon';
import type { Dialogue, DialogueNode } from '../content/types';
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

export function cuedChips(node: DialogueNode): string[] {
  return node.support?.cued ?? [];
}
