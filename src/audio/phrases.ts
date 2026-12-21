/**
 * How a word is heard when it is named (S47, amends S34 and S37). Kokoro invents sounds on inputs of a few phonemes,
 * so no word is voiced alone: a text of exactly one word with no punctuation of its own is voiced and played inside
 * the `carrier` of `content/audio-phrases.json` ("La palabra es: {}."), by rule and with no list to keep. The word
 * comes last, after the pause of the colon, so it does not run into the s of "es"; the owner chose this form by ear
 * on 2026-12-15. An utterance keeps its punctuation and its own clip ("¡Adiós!"). `phrases` holds the exceptions:
 * longer texts that come out wrong alone, each with the phrase it is heard in. Pure.
 */
import { nfc, tokens } from '../content/text';

export interface PhraseTable {
  /** Frame of the sound drills, with `{}` where the word goes */
  carrier?: string;
  /** Exact voiced text (NFC, trimmed) to the phrase that holds it */
  phrases: Record<string, string>;
}

/**
 * Read the table from its JSON; anything malformed gives an empty table. The JSON also holds `onset_critical`
 * (the keys whose first sound the carrier may blur), which is for the audio work and is not read here.
 */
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

/** A cited word: one word with no punctuation of its own (the skill's rule in validate_course.py). */
export function isCited(text: string): boolean {
  const t = nfc(text).trim();
  return !/^[¿¡"«]|[.?!,;:"»…]$/u.test(t) && !t.includes('{') && tokens(t).length === 1;
}

/** The phrase `text` is heard in: its table entry, else the carrier for a cited word, else undefined. */
export function phraseOf(table: Partial<PhraseTable> | null | undefined, text: string): string | undefined {
  const key = nfc(text).trim();
  return table?.phrases?.[key] ?? (table?.carrier !== undefined && isCited(key) ? carrierOf(table.carrier, key) : undefined);
}

const bare = (text: string): string => nfc(text).trim().replace(/[.?!¿¡]+$/u, '').replace(/^[¿¡]+/u, '');

/** The carrier frame with a word in it: the text that is voiced. */
export function carrierOf(carrier: string, text: string): string {
  return carrier.replace('{}', bare(text));
}

/**
 * The text the audio generator voices for `text`: the one rule of the plan (the skill's gen_audio.py `plan`, audio.md
 * "the phrase table"). A cited word is voiced in the carrier and a text of the table as its phrase, and the bare text
 * is then not voiced. While the carrier is not settled the bare text stays, until carrier audio is generated
 * (`withCarrier`). Any other text is voiced as it is. The player's side of this is `chooseClip`
 * (src/audio/manifest.ts), which plays the phrase whenever the phrase has clips.
 */
export function voicedText(table: PhraseTable | undefined, text: string, withCarrier = false): string {
  const key = nfc(text).trim();
  const phrase = phraseOf(table, key);
  if (phrase === undefined) return key;
  const carried = table?.carrier !== undefined && phrase === carrierOf(table.carrier, key);
  return carried && !withCarrier ? key : phrase;
}

/**
 * The carrier frame as shown on screen: the cited word between comillas and in its own case, "La palabra es:
 * «bonita».". Spanish marks a word that is mentioned, not used; unmarked, the line reads as a sentence about the
 * word ("the word is pretty"), and "La palabra es: es." as a typing error. A capital that came from a sentence-initial
 * option goes, a name's stays. The voiced text is unchanged.
 */
/**
 * The words of the course's names (cast and proper nouns): the keys that keep their capital when shown. Every other
 * capital in the table comes from an option that starts a sentence.
 */
export function properNames(course: { cast: readonly { name: string }[]; proper_nouns: readonly string[] }): string[] {
  const out = new Set<string>();
  for (const text of [...course.cast.map((c) => c.name), ...course.proper_nouns]) {
    for (const w of nfc(text).split(/[^\p{L}]+/u)) if (/^\p{Lu}/u.test(w)) out.add(w);
  }
  return [...out];
}

export function citedDisplay(carrier: string, text: string, names: readonly string[] = []): string {
  const word = bare(text);
  return carrier.replace('{}', `«${names.includes(word) ? word : word.toLocaleLowerCase('es')}»`);
}
