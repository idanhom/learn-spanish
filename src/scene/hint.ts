/**
 * Help with a typed answer in a scene, in two steps (S61): first the first letter of each word, then the whole answer.
 * The first step still leaves the word to be remembered; an answer typed after the second is no recall at all. Pure.
 */
import { COPIED, gradeOf, HARD } from '../scheduler/grades';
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

export { COPIED };

export interface TypedGrade { rating: Rating; hinted: boolean; check: 'correct' | 'wrong' | 'skip' | typeof COPIED; attempts: 1 | 2 }

/**
 * How a typed answer counts for its words: at most Hard after a hint, and as not known once the answer was shown
 * (MEM-06). `retry`: a second try at the beat, after the reply to the first (S67). It is a second attempt, so at most
 * Hard. `copied`: the line in sight held the answer. On a second try that is as good as "Show the answer". On a first
 * try it says nothing about the word either way (S79): it is logged as an answer with help, and the caller grades no
 * card for it.
 */
export function gradeTyped(right: boolean, help: Help, o: { retry?: boolean; copied?: boolean } = {}): TypedGrade {
  const attempts = o.retry ? 2 : 1;
  if (right && o.copied && !o.retry && help !== 'answer') return { rating: HARD, hinted: true, check: COPIED, attempts };
  const check = !right ? 'wrong' : help === 'answer' || o.copied ? 'skip' : 'correct';
  const hinted = help !== 'none';
  return { rating: gradeOf({ result: check, attempts, hinted }), hinted, check, attempts };
}
