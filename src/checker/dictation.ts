/**
 * Dictation alignment (mechanics "dictation", LIS-19, SYL-26). Target and answer tokens (normalised as typed
 * Spanish, ARC-25) are aligned by token edit distance. A target pair typed as one token, or one target token typed
 * as two, is a `boundary` error; each target word is ok, accent, spelling, boundary, missing or wrong, and extra
 * typed words are listed. All ok or accent: Good. Only accent, spelling or boundary: Hard. Any missing, wrong or
 * extra word: the learner retries after the positions are marked, then sees the transcript (Again).
 * Word-boundary errors are reported apart from spelling and accent errors. Accent slips are never critical here (S14).
 */
import type { Rating } from '../store/events';
import { damerauLevenshtein } from './distance';
import type { CheckerLexicon } from './lexicon';
import { answerTokens, fold } from './normalize';
import { spellingKey, type SpellingClass } from './spelling';
import { classifyToken } from './tokens';

export type WordClass = 'ok' | 'accent' | 'spelling' | 'boundary' | 'missing' | 'wrong';

export interface AlignedWord {
  target: string;
  /** The typed token aligned with it (a merged token for a boundary error) */
  typed?: string;
  cls: WordClass;
}

export interface DictationResult {
  words: AlignedWord[];
  extra: string[];
  rating: Rating;
  /** True when a missing, wrong or extra word asks for a retry before the transcript */
  retry: boolean;
  spelling: SpellingClass[];
  boundaries: number;
}

type Op =
  | { kind: 'sub'; cls: WordClass; classes: SpellingClass[] }
  | { kind: 'miss' }
  | { kind: 'extra' }
  | { kind: 'merge' }
  | { kind: 'split' };

interface Cell {
  cost: number;
  op?: Op;
}

const close = (a: string, b: string) => fold(a) === fold(b) || spellingKey(fold(a)) === spellingKey(fold(b));

function subCost(typed: string, target: string, lexicon: CheckerLexicon | undefined): { cost: number; op: Op } {
  const v = classifyToken(typed, target, { context: 'meaning', lexicon });
  if (v.result === 'ok') return { cost: 0, op: { kind: 'sub', cls: 'ok', classes: [] } };
  if (v.result === 'accent' || v.result === 'accent_critical') return { cost: 0.1, op: { kind: 'sub', cls: 'accent', classes: ['accent'] } };
  if (v.result === 'spelling') return { cost: 0.3, op: { kind: 'sub', cls: 'spelling', classes: v.classes } };
  const d = damerauLevenshtein(fold(typed), fold(target)) / Math.max(1, [...target].length);
  return { cost: 0.5 + 0.5 * Math.min(1, d), op: { kind: 'sub', cls: 'wrong', classes: [] } };
}

export function alignDictation(target: string, answer: string, lexicon?: CheckerLexicon): DictationResult {
  const t = answerTokens(target);
  const a = answerTokens(answer);
  const dp: Cell[][] = Array.from({ length: t.length + 1 }, () => Array.from({ length: a.length + 1 }, () => ({ cost: Infinity })));
  const at = (i: number, j: number) => (dp[i] as Cell[])[j] as Cell;
  at(0, 0).cost = 0;
  const relax = (i: number, j: number, from: Cell, cost: number, op: Op) => {
    const c = at(i, j);
    if (from.cost + cost < c.cost) {
      c.cost = from.cost + cost;
      c.op = op;
    }
  };
  for (let i = 0; i <= t.length; i++) {
    for (let j = 0; j <= a.length; j++) {
      const here = at(i, j);
      if (here.cost === Infinity) continue;
      if (i < t.length) relax(i + 1, j, here, 1, { kind: 'miss' });
      if (j < a.length) relax(i, j + 1, here, 1, { kind: 'extra' });
      if (i < t.length && j < a.length) {
        const s = subCost(a[j] as string, t[i] as string, lexicon);
        relax(i + 1, j + 1, here, s.cost, s.op);
      }
      if (i + 1 < t.length && j < a.length && close(a[j] as string, `${t[i]}${t[i + 1]}`)) relax(i + 2, j + 1, here, 0.4, { kind: 'merge' });
      if (i < t.length && j + 1 < a.length && close(`${a[j]}${a[j + 1]}`, t[i] as string)) relax(i + 1, j + 2, here, 0.4, { kind: 'split' });
    }
  }
  const words: AlignedWord[] = [];
  const extra: string[] = [];
  const spelling: SpellingClass[] = [];
  let i = t.length;
  let j = a.length;
  while (i > 0 || j > 0) {
    const op = at(i, j).op as Op;
    if (op.kind === 'sub') {
      words.unshift({ target: t[i - 1] as string, typed: a[j - 1] as string, cls: op.cls });
      spelling.push(...op.classes);
      i -= 1;
      j -= 1;
    } else if (op.kind === 'miss') {
      words.unshift({ target: t[i - 1] as string, cls: 'missing' });
      i -= 1;
    } else if (op.kind === 'extra') {
      extra.unshift(a[j - 1] as string);
      j -= 1;
    } else if (op.kind === 'merge') {
      const typed = a[j - 1] as string;
      words.unshift({ target: t[i - 2] as string, typed, cls: 'boundary' }, { target: t[i - 1] as string, typed, cls: 'boundary' });
      i -= 2;
      j -= 1;
    } else {
      words.unshift({ target: t[i - 1] as string, typed: `${a[j - 2]} ${a[j - 1]}`, cls: 'boundary' });
      i -= 1;
      j -= 2;
    }
  }
  const bad = extra.length > 0 || words.some((w) => w.cls === 'missing' || w.cls === 'wrong');
  const minor = words.some((w) => w.cls === 'spelling' || w.cls === 'boundary');
  const rating: Rating = bad ? 1 : minor ? 2 : 3;
  const boundaries = words.filter((w) => w.cls === 'boundary').length;
  return { words, extra, rating, retry: bad, spelling: [...new Set(spelling)], boundaries };
}
