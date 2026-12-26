/**
 * Grades from performance, never from self-report (MEM-06, S14). Easy comes only from the "Too easy" override
 * and, in the replay, from Good on the first review of a skipped word (S46).
 *
 * | Outcome                                                                       | Rating |
 * | correct first attempt: exact, variant, accent on a non-critical form            | Good   |
 * | minor misspelling: spelling class (b/v, n for ñ...), accepted typo (S78)         | Good   |
 * | form error: missing article, critical accent slip                               | Hard   |
 * | correct only on the second attempt, or after a hint                             | Hard   |
 * | wrong twice, "Show me", or a wrong option                                       | Again  |
 * | "My answer is right" override                                                   | Good   |
 * | "Too easy" override                                                             | Easy   |
 */
import type { Rating } from '../store/events';

export const AGAIN = 1 as const;
export const HARD = 2 as const;
export const GOOD = 3 as const;
export const EASY = 4 as const;

/**
 * The `check` of a first try in a scene that stood whole in the Spanish in sight (S79). It is no recall and no
 * failure: it grades no card, names no word, and the measures of what the learner can do leave it out.
 */
export const COPIED = 'copied';

/** Results of the typed-answer checker (mechanics, "Typed Spanish"). */
export type AnswerResult = 'exact' | 'variant' | 'accent' | 'accent_critical' | 'article' | 'spelling' | 'typo' | 'wrong';

/**
 * From best to worst. An answer with several slips gets the worst result, and its rating is that result's, so the
 * order follows the ratings: a misspelling beside a missing article is still `article`, Hard (S78).
 */
export const RESULT_ORDER: readonly AnswerResult[] = [
  'exact', 'variant', 'accent', 'spelling', 'typo', 'accent_critical', 'article', 'wrong',
];

/** The rating one checker result earns on a first attempt with no hint. */
export function ratingOfResult(result: AnswerResult): Rating {
  switch (result) {
    case 'exact':
    case 'variant':
    case 'accent':
    // S78: the learner knew the word. The note still shows the spelling, and the slip is logged in its class.
    case 'spelling':
    case 'typo':
      return GOOD;
    case 'accent_critical':
    case 'article':
      return HARD;
    case 'wrong':
      return AGAIN;
  }
}

export interface Attempt {
  /** Checker result of the answer that ended the trial, or `correct` for a tapped option */
  result: AnswerResult | 'correct' | 'skip';
  attempts: 1 | 2;
  /** A hint, cued keyword or replayed clue was used */
  hinted: boolean;
}

/** The FSRS rating of one trial (MEM-06). */
export function gradeOf(a: Attempt): Rating {
  if (a.result === 'skip' || a.result === 'wrong') return AGAIN;
  const base = a.result === 'correct' ? GOOD : ratingOfResult(a.result);
  return a.attempts === 2 || a.hinted ? (Math.min(base, HARD) as Rating) : base;
}

/** The rating an override sets on its review. */
export function overrideRating(reason: 'my_answer_right' | 'too_easy'): 3 | 4 {
  return reason === 'too_easy' ? EASY : GOOD;
}

/** A trial counts as a correct recall at Hard or better. */
export const isCorrect = (r: Rating): boolean => r >= HARD;
