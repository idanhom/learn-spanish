/**
 * Dialogue pattern matching (mechanics "Dialogue engine", matching). The input is normalised with the checker
 * (ARC-25), accent-folded, and digits are read as Spanish number words; patterns are normalised the same way. A
 * `{slot}` matches 1 to 3 tokens and `{name}` is captured. A pattern matches when its tokens appear contiguously
 * anywhere in the input; each pattern token may also match as an accepted typo or spelling slip (ARC-26), which
 * needs the lexicon (without it, typo tolerance is off, as in the checker). A comma written inside a pattern asks for a
 * punctuation mark at that place (S92); a pattern without one takes the answer with or without.
 */
import { SLOT_MAX_TOKENS } from '../config';
import { classifyToken } from '../checker/tokens';
import type { CheckerLexicon } from '../checker/lexicon';
import { fold, normalize } from '../checker/normalize';
import { nfc } from '../content/text';
import { ENGLISH_WORDS } from '../checker/variants';
import { numberWords, unoForms } from './numbers';

export interface InputToken {
  t: string;
  /** Other spellings a token from digits stands for (uno, un, una) */
  alts?: string[];
  /** A punctuation mark stands between this token and the next (read only by an unbroken match, S87) */
  brk?: true;
}

/** `brk`: the pattern has a punctuation mark after this word, so the input must have one there too (S92). */
export type PatternToken = { word: string; brk?: true } | { slot: string };

const SLOT_RE = /\{([a-z_]+)\}/g;
const WORD_RE = /[a-zñ]+|\d+/g;

/** What sets one part of an answer off from the next: "No, soy yo" against "No soy yo". */
const BREAK_RE = /[,.;:!?¡¿…]/;

/**
 * Normalised, folded tokens of learner input or of a pattern without slots. The words are those of the normalised
 * text; a token before a punctuation mark is marked, for the match that asks for unbroken words.
 */
export function inputTokens(text: string): InputToken[] {
  const out: InputToken[] = [];
  // Punctuation is kept here and passed over by WORD_RE, so the words are the same as after `normalize`.
  const s = fold(nfc(text).toLowerCase());
  let end = 0;
  for (const m of s.matchAll(WORD_RE)) {
    const last = out[out.length - 1];
    if (last && BREAK_RE.test(s.slice(end, m.index))) last.brk = true;
    end = m.index + m[0].length;
    const w = m[0];
    if (!/^\d+$/.test(w)) {
      out.push({ t: w });
      continue;
    }
    const words = fold(numberWords(Number(w))).split(' ');
    words.forEach((t, i) => {
      const alts = i === words.length - 1 ? unoForms(t) : [t];
      out.push(alts.length > 1 ? { t, alts } : { t });
    });
  }
  return out;
}

export function compilePattern(pattern: string): PatternToken[] {
  const out: PatternToken[] = [];
  let last = 0;
  const words = (part: string): PatternToken[] => inputTokens(part).map((x) => (x.brk ? { word: x.t, brk: true } : { word: x.t }));
  for (const m of pattern.matchAll(SLOT_RE)) {
    const part = pattern.slice(last, m.index);
    out.push(...words(part));
    const before = out[out.length - 1];
    // "no, {a}": the mark stands at the end of the part before the slot, where no word follows it.
    if (before && 'word' in before && BREAK_RE.test(/[^\p{L}\d]*$/u.exec(part)?.[0] ?? '')) before.brk = true;
    out.push({ slot: m[1] as string });
    last = m.index + m[0].length;
  }
  out.push(...words(pattern.slice(last)));
  return out;
}

export interface MatchOptions {
  lexicon?: CheckerLexicon | undefined;
  /** The learner's name: a `{name}` slot captures all of it when the input has it there */
  name?: string | undefined;
  /**
   * S87: the matched words stand with no punctuation between them. For a denial ("no soy"), which "No, soy yo"
   * and "¡No! ¡Soy yo!" are not.
   */
  unbroken?: boolean | undefined;
}

export interface Match {
  start: number;
  end: number;
  slots: Record<string, string>;
}

/** One input token against one pattern word: equal after the fold, a digit alternative, or an accepted slip. */
export function tokenMatches(input: InputToken, word: string, lexicon?: CheckerLexicon): boolean {
  if (input.t === word || input.alts?.includes(word)) return true;
  const v = classifyToken(input.t, word, { context: 'meaning', lexicon });
  return v.result === 'spelling' || v.result === 'typo';
}

function matchAt(p: readonly PatternToken[], inp: readonly InputToken[], pi: number, ii: number, o: MatchOptions, slots: Record<string, string>): number | null {
  if (pi === p.length) return ii;
  const tok = p[pi] as PatternToken;
  const more = pi + 1 < p.length;
  if ('word' in tok) {
    const it = inp[ii];
    if (!it || !tokenMatches(it, tok.word, o.lexicon) || (o.unbroken && more && it.brk) || (tok.brk && more && !it.brk)) return null;
    return matchAt(p, inp, pi + 1, ii + 1, o, slots);
  }
  const lengths: number[] = [];
  const name = tok.slot === 'name' && o.name ? inputTokens(o.name).map((x) => x.t) : [];
  if (name.length && name.every((t, k) => inp[ii + k]?.t === t)) lengths.push(name.length);
  for (let n = 1; n <= SLOT_MAX_TOKENS; n++) if (!lengths.includes(n)) lengths.push(n);
  for (const n of lengths) {
    if (ii + n > inp.length) continue;
    if (o.unbroken && inp.slice(ii, ii + n).some((x, k) => x.brk && (more || k < n - 1))) continue;
    const end = matchAt(p, inp, pi + 1, ii + n, o, slots);
    if (end !== null) {
      slots[tok.slot] = inp.slice(ii, ii + n).map((x) => x.t).join(' ');
      return end;
    }
  }
  return null;
}

/** The first contiguous match of `pattern` in `input`, or null. */
export function matchPattern(pattern: readonly PatternToken[], input: readonly InputToken[], o: MatchOptions = {}): Match | null {
  if (!pattern.length) return null;
  for (let start = 0; start < input.length; start++) {
    const slots: Record<string, string> = {};
    const end = matchAt(pattern, input, 0, start, o, slots);
    if (end !== null) return { start, end, slots };
  }
  return null;
}

/** True when `text` matches any of the patterns. */
export function matchesAny(patterns: readonly string[], text: string, o: MatchOptions = {}): Match | null {
  const input = inputTokens(text);
  for (const p of patterns) {
    const m = matchPattern(compilePattern(p), input, o);
    if (m) return m;
  }
  return null;
}

/** At least half the tokens are common English words that are not Spanish lexicon forms (repair, SLA-13). */
export function mostlyEnglish(text: string, lexicon?: CheckerLexicon): boolean {
  const toks = normalize(text).split(' ').filter(Boolean);
  if (!toks.length) return false;
  const english = toks.filter((t) => ENGLISH_WORDS.has(t) && !(lexicon?.isForm(t) ?? false)).length;
  return english * 2 >= toks.length;
}
