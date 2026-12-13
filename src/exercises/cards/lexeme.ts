/** Lexeme lookup and meaning options for card and introduction trials (pure apart from the trial API). */
import { recognitionOptions } from '../../planner/intro';
import type { Lexeme } from '../../content/types';
import type { TrialApi } from '../api';

/** The trial's lexeme: on intro trials it travels with the trial; on card trials it comes from the index. */
export function trialLexeme(api: TrialApi): Lexeme | undefined {
  return api.trial.lexeme ?? api.env.lexicon?.lexeme(api.trial.family);
}

/**
 * Pick-the-meaning options (mechanics "Cards from the lexicon", step 2): the gloss and up to 3 other glosses,
 * from the same session's new words first, then the rest of the unit.
 */
export function meaningOptions(api: TrialApi, lx: Lexeme): { options: string[]; answer: number } {
  const unitLex = api.env.unit?.lexicon ?? [];
  const same = unitLex.filter((l) => l.session === lx.session);
  const pool = same.length >= 4 ? same : unitLex;
  return recognitionOptions(lx, pool, `${api.env.seed}:${api.trial.key}`);
}
