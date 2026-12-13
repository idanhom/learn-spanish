/**
 * Spanish text helpers mirroring the skill's scripts/spanish.py (`tokens`, `chunk_segments`, `token_spans`,
 * `norm_phrase`, `fold`), so the app resolves tokens exactly as the validator did (APP-07).
 */

export const LETTERS = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const TOKEN_RE = new RegExp(`[${LETTERS}]+`, 'g');
const PLACEHOLDER_RE = /\{[a-z_]+\}/g;
const FOLD_FROM = 'áéíóúüÁÉÍÓÚÜ';
const FOLD_TO = 'aeiouuAEIOUU';

export const nfc = (text: string): string => text.normalize('NFC');

/** Lowercase and remove acute accents and diaeresis, but keep ñ (ARC-25). */
export function fold(text: string): string {
  let out = '';
  for (const ch of nfc(text).toLowerCase()) {
    const i = FOLD_FROM.indexOf(ch);
    out += i >= 0 ? (FOLD_TO[i] ?? ch) : ch;
  }
  return out;
}

/** Word tokens in order, lowercased, with `{placeholders}` removed. */
export function tokens(text: string): string[] {
  return (nfc(text).replace(PLACEHOLDER_RE, ' ').match(TOKEN_RE) ?? []).map((t) => t.toLowerCase());
}

/** Lowercased token string used to match chunks and dialogue patterns. */
export const normPhrase = (text: string): string => tokens(text).join(' ');

/**
 * Token sequences of a chunk, split at a slot written as `...`, an ellipsis or `___`. Parts of one token are
 * dropped: "¿Cómo se dice... en español?" gives [["cómo", "se", "dice"], ["en", "español"]].
 */
export function chunkSegments(text: string): string[][] {
  const segs = nfc(text).split(/\.\.\.|…|___/).map(tokens);
  if (segs.length === 1) return segs[0] && segs[0].length ? [segs[0]] : [];
  return segs.filter((s) => s.length >= 2);
}

/** Tokens in order, each with `inQuestion` true inside a ¿...? or ¡...! span. Same tokens as `tokens()`. */
export function tokenSpans(text: string): { token: string; inQuestion: boolean }[] {
  const stripped = nfc(text).replace(PLACEHOLDER_RE, (m) => ' '.repeat(m.length));
  const spans: [number, number][] = [];
  for (const m of stripped.matchAll(/¿[^?]*\?|¡[^!]*!/g)) spans.push([m.index, m.index + m[0].length]);
  const out: { token: string; inQuestion: boolean }[] = [];
  for (const m of stripped.matchAll(TOKEN_RE)) {
    out.push({ token: m[0].toLowerCase(), inQuestion: spans.some(([a, b]) => a <= m.index && m.index < b) });
  }
  return out;
}
