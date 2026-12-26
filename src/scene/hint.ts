/**
 * Help with a typed answer in a scene, in two steps (S61): first the first letter of each word, then the whole answer.
 * The first step still leaves the word to be remembered; an answer typed after the second is no recall at all. Pure.
 */
import { gradeOf } from '../scheduler/grades';
import type { Rating } from '../store/events';
import type { AskBeat, NoteBeat } from './types';

export type Help = 'none' | 'letters' | 'answer';

/** Sample words of the model answers that stand for the learner's own name and country. */
export const OWN: ReadonlySet<string> = new Set(['Sam', 'Canadá']);

/** "Sí, soy yo." as "S_, s__ y_.": the learner's own words are left open. */
export function firstLetters(beat: AskBeat | NoteBeat): string {
  const text = beat.kind === 'note' ? (beat.answers[0] ?? '') : beat.model_es;
  return text.replace(/\p{L}+/gu, (w) => (OWN.has(w) ? '…' : w.charAt(0) + '_'.repeat(w.length - 1)));
}

export interface TypedGrade { rating: Rating; hinted: boolean; check: 'correct' | 'wrong' | 'skip'; attempts: 1 | 2 }

/**
 * How a typed answer counts for its words: at most Hard after a hint, and as not known once the answer was shown
 * (MEM-06). `again`: this is a second try at the beat, after the reply to the first (S67). It is a second attempt, so
 * at most Hard; when the line in sight held the answer (`shown`), typing it is copying and counts as not known.
 */
export function gradeTyped(right: boolean, help: Help, again?: { shown: boolean }): TypedGrade {
  const check = !right ? 'wrong' : help === 'answer' || again?.shown ? 'skip' : 'correct';
  const hinted = help !== 'none';
  const attempts = again ? 2 : 1;
  return { rating: gradeOf({ result: check, attempts, hinted }), hinted, check, attempts };
}
