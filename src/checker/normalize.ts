/**
 * Typed-Spanish normalisation (ARC-25): NFC, trim, collapse spaces, lowercase, remove ¿ ¡ ? ! . , ; : and
 * … « » " (curly quotes too). Fold with an explicit table: á é í ó ú ü to a e i o u u, never ñ.
 */
import { fold as foldText, nfc } from '../content/text';

const PUNCT = /[¿¡?!.,;:…«»"“”]/g;

export const fold = foldText;

export function normalize(text: string): string {
  return nfc(text).trim().replace(/\s+/g, ' ').toLowerCase().replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();
}

/** Tilde forms the RAE no longer asks for: they count as exact with no note. */
const OPTIONAL_TILDE: Readonly<Record<string, string>> = {
  sólo: 'solo', éste: 'este', ésta: 'esta', éstos: 'estos', éstas: 'estas', ése: 'ese', ésa: 'esa', ésos: 'esos',
  ésas: 'esas', aquél: 'aquel', aquélla: 'aquella', aquéllos: 'aquellos', aquéllas: 'aquellas',
};

/** Normalised tokens, with optional tildes dropped. */
export function answerTokens(text: string): string[] {
  const n = normalize(text);
  return n ? n.split(' ').map((t) => OPTIONAL_TILDE[t] ?? t) : [];
}

/** A missing ¿ or ¡ when the raw answer has ? or ! (spelling class `inverted_mark`, SYL-26). */
export function missingInvertedMark(raw: string): boolean {
  return (raw.includes('?') && !raw.includes('¿')) || (raw.includes('!') && !raw.includes('¡'));
}
