/**
 * Prompts before the model (SLA-09, GRM-11, SPK-16): after a first wrong attempt, one prompt that names the
 * feature and keeps the answer hidden. Order: the item's `hint_en`; then, against the closest accepted answer,
 * mostly English, a verb form of the same lexeme differing in person or tense, the article, one or more than one,
 * tú against usted, a missing word, one word too many; otherwise the generic line with the prompt replayed.
 * Every key maps to `checker.prompts.<key>` in src/copy/en.json.
 */
import { tokenDistance } from './distance';
import type { CheckerLexicon } from './lexicon';
import { answerTokens, fold } from './normalize';
import { ARTICLES, ENGLISH_WORDS, TU_FORMS, USTED_FORMS } from './variants';

export type PromptKey =
  | 'hint' | 'english' | 'verb_person' | 'verb_tense' | 'article' | 'number' | 'register' | 'missing' | 'extra' | 'generic';

export interface Prompt {
  key: PromptKey;
  /** The item's own hint, for key `hint` */
  text?: string;
  /** For `generic`: replay the prompt audio */
  replay?: boolean;
  /**
   * What the answer already has right, when it differs from the closest accepted answer in this one token only:
   * the Warm style names it first (VOI-05)
   */
  right?: 'verb' | 'noun' | 'word';
}

export interface PromptOptions {
  hint_en?: string | undefined;
  lexicon?: CheckerLexicon | undefined;
}

function mostlyEnglish(toks: readonly string[], lex: CheckerLexicon | undefined): boolean {
  if (!toks.length) return false;
  const english = toks.filter((t) => ENGLISH_WORDS.has(t) && !(lex?.isForm(t) ?? false)).length;
  return english * 2 >= toks.length;
}

const isPluralOf = (a: string, b: string) => a === `${b}s` || a === `${b}es`;

function pairPrompt(t: string, g: string, lex: CheckerLexicon | undefined): Prompt | null {
  if (lex) {
    const shared = lex.lexemesOf(t).some((id) => lex.lexemesOf(g).includes(id));
    const tt = lex.formTags(t);
    const tg = lex.formTags(g);
    if (shared && tt && tg) {
      const persons = new Set([tt.p, tg.p]);
      if (tt.p !== tg.p && persons.has('2s') && persons.has('3s')) return { key: 'register', right: 'verb' };
      if (tt.p !== tg.p) return { key: 'verb_person', right: 'verb' };
      if (tt.t !== tg.t) return { key: 'verb_tense', right: 'verb' };
    }
  }
  if (ARTICLES.has(t) && ARTICLES.has(g)) return { key: 'article', right: 'noun' };
  if ((TU_FORMS.has(t) && USTED_FORMS.has(g)) || (USTED_FORMS.has(t) && TU_FORMS.has(g))) return { key: 'register' };
  if (isPluralOf(t, g) || isPluralOf(g, t)) return { key: 'number', right: 'word' };
  return null;
}

export function promptFor(answer: string, accepted: readonly string[], opts: PromptOptions = {}): Prompt {
  if (opts.hint_en) return { key: 'hint', text: opts.hint_en };
  const a = answerTokens(answer).map(fold);
  if (mostlyEnglish(answerTokens(answer), opts.lexicon)) return { key: 'english' };
  let closest: string[] | undefined;
  let closestRaw: string[] = [];
  let best = Number.POSITIVE_INFINITY;
  for (const acc of accepted) {
    const raw = answerTokens(acc);
    const d = tokenDistance(a, raw.map(fold));
    if (d < best) {
      best = d;
      closest = raw.map(fold);
      closestRaw = raw;
    }
  }
  if (closest && a.length && a.length === closest.length) {
    const rawA = answerTokens(answer);
    for (let i = 0; i < a.length; i++) {
      if (a[i] === closest[i]) continue;
      const p = pairPrompt(rawA[i] as string, closestRaw[i] as string, opts.lexicon);
      if (!p) break;
      const only = a.every((x, j) => j === i || x === closest?.[j]);
      return only && p.right ? p : { key: p.key };
    }
  }
  if (closest && a.length && a.length < closest.length) return { key: 'missing' };
  if (closest && a.length > closest.length) return { key: 'extra' };
  return { key: 'generic', replay: true };
}
