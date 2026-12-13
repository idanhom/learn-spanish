/**
 * The feedback ladder for typed answers (mechanics "The trial loop", MEM-08, SLA-09, SLA-10, GRM-11, SPK-16):
 * correct on the first attempt gives the checker's rating; wrong on the first attempt gives one prompt that names
 * the feature without the answer, then a retry; wrong on the second attempt gives the full model (Again). A correct
 * second attempt, or one after a hint, is at most Hard (MEM-06). Pure.
 */
import { gradeOf } from '../scheduler/grades';
import type { CheckerLexicon } from '../checker/lexicon';
import { promptFor, type Prompt } from '../checker/prompts';
import { checkTyped, type CheckContext, type CheckOutcome } from '../checker/typed';
import type { Rating } from '../store/events';

export interface TypedOptions {
  context: CheckContext;
  lexicon?: CheckerLexicon | undefined;
  targets?: readonly string[] | undefined;
  /** The item's hint, used as the first prompt unless it was already shown */
  hint_en?: string | undefined;
  /** A hint, cued keyword or replayed clue was used before answering */
  hinted?: boolean | undefined;
}

export type TypedStep =
  | { outcome: 'correct'; rating: Rating; attempts: 1 | 2; check: CheckOutcome }
  | { outcome: 'prompt'; prompt: Prompt; attempts: 1; check: CheckOutcome }
  | { outcome: 'model'; rating: 1; attempts: 2; check: CheckOutcome };

export function typedAttempt(answer: string, accepted: readonly string[], attempt: 1 | 2, o: TypedOptions): TypedStep {
  const check = checkTyped(answer, accepted, { context: o.context, lexicon: o.lexicon, targets: o.targets ?? [] });
  if (check.result !== 'wrong') {
    return { outcome: 'correct', rating: gradeOf({ result: check.result, attempts: attempt, hinted: o.hinted === true }), attempts: attempt, check };
  }
  if (attempt === 1) {
    const prompt = promptFor(answer, accepted, { hint_en: o.hinted ? undefined : o.hint_en, lexicon: o.lexicon });
    return { outcome: 'prompt', prompt, attempts: 1, check };
  }
  return { outcome: 'model', rating: 1, attempts: 2, check };
}

/** The copy path of a prompt (`checker.prompts.<key>`), or the item's own hint text. */
export function promptText(p: Prompt, t: (path: string) => string): string {
  return p.key === 'hint' && p.text ? p.text : t(`checker.prompts.${p.key}`);
}
