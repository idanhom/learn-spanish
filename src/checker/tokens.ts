/**
 * One typed token against one target token: steps 3, 5 and 6 of the typed-Spanish checker, with the ñ guard
 * (ARC-25, ARC-26, S14, SYL-26). Lexicon checks use every unit of the course; without a lexicon, typo tolerance
 * is off (the index loads at idle time after first paint).
 */
import { TYPO_MIN_LETTERS } from '../config';
import { damerauLevenshtein, differingPositions } from './distance';
import type { CheckerLexicon } from './lexicon';
import { fold } from './normalize';
import { spellingClasses, spellingKey, type SpellingClass } from './spelling';
import { N_TILDE_GUARD } from './variants';

export type CheckContext = 'form' | 'meaning';

export type Note =
  | { kind: 'inverted_mark' }
  | { kind: 'spain_only'; word: string; latam: string }
  | { kind: 'accent'; word: string; typed: string; letters: string[] }
  | { kind: 'accent_critical'; word: string; typed: string }
  | { kind: 'article'; answer: string }
  | { kind: 'spelling'; word: string; typed: string; classes: SpellingClass[] }
  | { kind: 'typo'; word: string; typed: string; positions: number[] }
  | { kind: 'n_tilde'; word: string; typed: string };

export type TokenResult = 'ok' | 'accent' | 'accent_critical' | 'spelling' | 'typo' | 'wrong';

export interface TokenVerdict {
  result: TokenResult;
  classes: SpellingClass[];
  note?: Note;
}

export interface TokenOptions {
  context: CheckContext;
  lexicon?: CheckerLexicon | undefined;
}

/** Letters of `target` that carry an accent the typed token lacks, or the reverse. */
function accentLetters(typed: string, target: string): string[] {
  const t = [...typed];
  const out: string[] = [];
  [...target].forEach((ch, i) => {
    if (ch !== t[i]) out.push(ch);
  });
  return out;
}

/**
 * A token is accent-critical when its lexeme has `accent_critical: true` or its folded form matches two or more
 * different forms in the lexicon. Only form-recall contexts grade it Hard; dictation and meaning stay Good (S14).
 */
function isCritical(typed: string, target: string, lex: CheckerLexicon | undefined): boolean {
  if (!lex) return false;
  return lex.isAccentCritical(target) || lex.isAccentCritical(typed) || lex.foldedForms(fold(target)).length >= 2;
}

export function classifyToken(typed: string, target: string, opts: TokenOptions): TokenVerdict {
  if (typed === target) return { result: 'ok', classes: [] };
  const ft = fold(typed);
  const fg = fold(target);
  const lex = opts.lexicon;
  // ñ guard: n typed for ñ makes another word from the built-in list.
  if (fg.includes('ñ') && ft === fg.replace(/ñ/g, 'n') && N_TILDE_GUARD.has(ft)) {
    return { result: 'wrong', classes: [], note: { kind: 'n_tilde', word: target, typed } };
  }
  if (ft === fg) {
    if (opts.context === 'form' && isCritical(typed, target, lex)) {
      return { result: 'accent_critical', classes: ['accent'], note: { kind: 'accent_critical', word: target, typed } };
    }
    return { result: 'accent', classes: ['accent'], note: { kind: 'accent', word: target, typed, letters: accentLetters(typed, target) } };
  }
  const isForm = lex?.isForm(typed) ?? false;
  if (!isForm && spellingKey(ft) === spellingKey(fg)) {
    const classes = spellingClasses(typed, target, fold);
    return { result: 'spelling', classes, note: { kind: 'spelling', word: target, typed, classes } };
  }
  if (lex && !isForm && [...fg].length >= TYPO_MIN_LETTERS && damerauLevenshtein(ft, fg) === 1) {
    return { result: 'typo', classes: [], note: { kind: 'typo', word: target, typed, positions: differingPositions(typed, target) } };
  }
  return { result: 'wrong', classes: [] };
}
