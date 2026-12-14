/**
 * The phrase table (S34 extended by S37): `content/audio-phrases.json` maps a short voiced text (one or two words:
 * an answer, an option, a drill word) to the phrase it is heard in. Kokoro invents sounds on inputs of a few
 * phonemes, so a short text is not voiced alone: the generator voices the phrase, and the engine plays the phrase
 * wherever it would have played the text (src/audio/manifest.ts `chooseClip`). A phrase always holds its text as an
 * unbroken run of words, so the clip still matches the answer. `carrier` is the one frame the sound drills use
 * ("La palabra es {}."): the word comes last, after a consonant-final word, where the model voices it cleanly. Pure.
 */
import { nfc, tokens } from '../content/text';

export interface PhraseTable {
  /** Frame of the sound drills, with `{}` where the word goes */
  carrier?: string;
  /** Exact voiced text (NFC, trimmed) to the phrase that holds it */
  phrases: Record<string, string>;
}

/** Read the table from its JSON; anything malformed gives an empty table. */
export function phraseTable(raw: unknown): PhraseTable {
  const r = (raw ?? {}) as { carrier?: unknown; phrases?: unknown };
  const out: PhraseTable = { phrases: {} };
  if (typeof r.carrier === 'string' && r.carrier.includes('{}')) out.carrier = r.carrier;
  if (r.phrases && typeof r.phrases === 'object') {
    for (const [k, v] of Object.entries(r.phrases as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) out.phrases[nfc(k).trim()] = nfc(v).trim();
    }
  }
  return out;
}

/** True when `phrase` holds every word of `text`, in order and unbroken (accents count, case does not). */
export function holdsText(phrase: string, text: string): boolean {
  const p = tokens(phrase);
  const t = tokens(text);
  if (!t.length || t.length > p.length) return false;
  for (let i = 0; i + t.length <= p.length; i++) if (t.every((w, k) => p[i + k] === w)) return true;
  return false;
}

/** The carrier frame with a word in it. */
export function carrierOf(carrier: string, text: string): string {
  return carrier.replace('{}', nfc(text).trim().replace(/[.?!¿¡]+$/u, '').replace(/^[¿¡]+/u, ''));
}
