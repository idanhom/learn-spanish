/**
 * English meaning recall, for typed `audio_meaning` and `text_meaning` cards. `gloss_en` splits on `,` `;` `/` and
 * " or "; text in parentheses is a note and is dropped; the whole gloss is kept as one more alternative.
 * Normalise: lowercase, strip punctuation, drop a leading "to", "a", "an" or "the", collapse spaces. Correct (Good)
 * on an equal alternative, or within Damerau-Levenshtein 1 of one of at least 5 letters. Otherwise Again with the
 * full gloss and audio, no retry, and "My answer is right" offered.
 */
import { MEANING_TYPO_MIN_LETTERS } from '../config';
import type { Rating } from '../store/events';
import { damerauLevenshtein } from './distance';

const LEADING = /^(to|a|an|the) /;

export function normalizeEnglish(text: string): string {
  const s = text
    .normalize('NFC')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s.replace(LEADING, '').trim();
}

/** The accepted English answers of a gloss. */
export function meaningAlternatives(gloss: string): string[] {
  const noNotes = gloss.replace(/\([^)]*\)/g, ' ');
  const parts = noNotes.split(/[,;/]| or /i).map(normalizeEnglish).filter(Boolean);
  const whole = normalizeEnglish(noNotes);
  return [...new Set([...parts, ...(whole ? [whole] : [])])];
}

export interface MeaningOutcome {
  correct: boolean;
  rating: Rating;
  /** The alternative that matched */
  matched?: string;
  typo?: boolean;
}

export function checkMeaning(answer: string, gloss: string): MeaningOutcome {
  const a = normalizeEnglish(answer);
  if (!a) return { correct: false, rating: 1 };
  const alts = meaningAlternatives(gloss);
  const exact = alts.find((alt) => alt === a);
  if (exact) return { correct: true, rating: 3, matched: exact };
  const near = alts.find((alt) => [...alt].length >= MEANING_TYPO_MIN_LETTERS && damerauLevenshtein(a, alt) === 1);
  if (near) return { correct: true, rating: 3, matched: near, typo: true };
  return { correct: false, rating: 1 };
}
