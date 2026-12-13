/**
 * The typed-Spanish checker (mechanics "The answer checker", ARC-25, ARC-26, S14, SYL-26, VOC-13).
 * Every accepted answer is compared and the best result kept. Steps, first match wins: exact; variant (a leading
 * subject pronoun added or dropped, a Spain-only word, coche for carro); accent; article; spelling; typo; wrong.
 * Several differing tokens are accepted when each passes the accent or spelling test and at most one is a typo;
 * the result is the most severe and the rating the lowest.
 */
import { RESULT_ORDER, ratingOfResult, type AnswerResult } from '../scheduler/grades';
import type { Rating } from '../store/events';
import type { CheckerLexicon } from './lexicon';
import { answerTokens, fold, missingInvertedMark } from './normalize';
import type { SpellingClass } from './spelling';
import { classifyToken, type CheckContext, type Note, type TokenVerdict } from './tokens';
import { ARTICLES, PREFER_LATAM, SPAIN_ONLY, SUBJECT_PRONOUNS } from './variants';

export type { CheckContext, Note };

export interface CheckOptions {
  /** `form` for en_es_typed, image_es, cloze, produce, build and error fix cards; `meaning` for dictation and the rest */
  context: CheckContext;
  lexicon?: CheckerLexicon | undefined;
  /** The item's targets: never reported as the confused item */
  targets?: readonly string[];
}

export interface CheckOutcome {
  result: AnswerResult;
  rating: Rating;
  /** The accepted answer that matched, null when wrong */
  matched: string | null;
  notes: Note[];
  /** Every spelling slip in its class, for the review event (SYL-26) */
  spelling: SpellingClass[];
  /** A form of another lexicon item was given (VOC-13) */
  confusedWith?: string;
}

interface Side {
  toks: string[];
  variant: boolean;
  notes: Note[];
}
interface Alignment {
  a: string[];
  g: string[];
  base: AnswerResult;
  notes: Note[];
}

const rank = (r: AnswerResult) => RESULT_ORDER.indexOf(r);
const worse = (a: AnswerResult, b: AnswerResult): AnswerResult => (rank(a) >= rank(b) ? a : b);
const TOKEN_TO_RESULT: Record<Exclude<TokenVerdict['result'], 'wrong'>, AnswerResult> = {
  ok: 'exact', accent: 'accent', accent_critical: 'accent_critical', spelling: 'spelling', typo: 'typo',
};

function sides(toks: string[], answerSide: boolean): Side[] {
  const out: Side[] = [{ toks, variant: false, notes: [] }];
  const notes: Note[] = [];
  const mapped = toks.map((t) => {
    const spain = answerSide ? SPAIN_ONLY[t] : undefined;
    if (spain) {
      notes.push({ kind: 'spain_only', word: t, latam: spain });
      return spain;
    }
    return PREFER_LATAM[t] ?? t;
  });
  if (mapped.some((t, i) => t !== toks[i])) out.push({ toks: mapped, variant: true, notes });
  for (const s of [...out]) {
    if (s.toks.length > 1 && SUBJECT_PRONOUNS.has(s.toks[0] as string)) out.push({ toks: s.toks.slice(1), variant: true, notes: s.notes });
  }
  return out;
}

function alignments(aTok: string[], gTok: string[], accepted: string): Alignment[] {
  const out: Alignment[] = [];
  const gs = sides(gTok, false);
  for (const a of sides(aTok, true)) {
    for (const g of gs) out.push({ a: a.toks, g: g.toks, base: a.variant || g.variant ? 'variant' : 'exact', notes: a.notes });
    if (gTok.length > 1 && ARTICLES.has(gTok[0] as string)) {
      out.push({ a: a.toks, g: gTok.slice(1), base: worse(a.variant ? 'variant' : 'exact', 'article'), notes: [...a.notes, { kind: 'article', answer: accepted.trim() }] });
    }
  }
  return out;
}

function evaluate(al: Alignment, opts: CheckOptions): { result: AnswerResult; notes: Note[]; spelling: SpellingClass[] } | null {
  if (!al.a.length || al.a.length !== al.g.length) return null;
  let result = al.base;
  const notes = [...al.notes];
  const spelling: SpellingClass[] = [];
  let typos = 0;
  for (let i = 0; i < al.a.length; i++) {
    const v = classifyToken(al.a[i] as string, al.g[i] as string, opts);
    if (v.result === 'wrong') return { result: 'wrong', notes: v.note ? [v.note] : [], spelling: [] };
    if (v.result === 'typo' && ++typos > 1) return { result: 'wrong', notes: [], spelling: [] };
    result = worse(result, TOKEN_TO_RESULT[v.result]);
    if (v.note) notes.push(v.note);
    spelling.push(...v.classes);
  }
  return { result, notes, spelling };
}

function confusion(aTok: string[], gTok: string[], opts: CheckOptions): string | undefined {
  const lex = opts.lexicon;
  if (!lex || !aTok.length) return undefined;
  let typed: string | undefined;
  for (const al of alignments(aTok, gTok, '')) {
    if (al.a.length !== al.g.length) continue;
    const diff = al.a.filter((t, i) => fold(t) !== fold(al.g[i] as string));
    if (diff.length >= 1) {
      typed = diff[0];
      break;
    }
  }
  if (typed === undefined && aTok.length === 1) typed = aTok[0];
  if (typed === undefined || !lex.isForm(typed)) return undefined;
  // "Another" item: not one the accepted answer itself uses, and not one of the item's targets.
  const exclude = new Set([...gTok.flatMap((g) => lex.lexemesOf(g)), ...(opts.targets ?? [])]);
  return lex.lexemesOf(typed).find((id) => !exclude.has(id));
}

export function checkTyped(answer: string, accepted: readonly string[], opts: CheckOptions): CheckOutcome {
  const aTok = answerTokens(answer);
  const inverted = missingInvertedMark(answer);
  let best: { result: AnswerResult; notes: Note[]; spelling: SpellingClass[]; matched: string } | null = null;
  const wrongNotes: Note[] = [];
  for (const acc of accepted) {
    const gTok = answerTokens(acc);
    for (const al of alignments(aTok, gTok, acc)) {
      const r = evaluate(al, opts);
      if (!r) continue;
      if (r.result === 'wrong') {
        for (const n of r.notes) if (!wrongNotes.some((w) => w.kind === n.kind)) wrongNotes.push(n);
        continue;
      }
      if (!best || rank(r.result) < rank(best.result)) best = { ...r, matched: acc };
    }
  }
  const extra: Note[] = inverted ? [{ kind: 'inverted_mark' }] : [];
  const extraClass: SpellingClass[] = inverted ? ['inverted_mark'] : [];
  if (best) {
    return {
      result: best.result, rating: ratingOfResult(best.result), matched: best.matched, notes: [...extra, ...best.notes],
      spelling: [...new Set([...extraClass, ...best.spelling])],
    };
  }
  const out: CheckOutcome = { result: 'wrong', rating: ratingOfResult('wrong'), matched: null, notes: [...extra, ...wrongNotes], spelling: extraClass };
  const closest = accepted.map(answerTokens).find((g) => g.length === aTok.length) ?? answerTokens(accepted[0] ?? '');
  const confused = confusion(aTok, closest, opts);
  if (confused) out.confusedWith = confused;
  return out;
}
