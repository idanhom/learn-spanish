/**
 * Voices the picker never uses (SPE-03): the novelty and very-low-quality filter lists of Readium Speech,
 * copied from `json/filters/novelty.json` and `json/filters/veryLowQuality.json` of the readium/speech repository
 * on GitHub (Copyright (c) 2024, Readium Foundation, BSD-3-Clause; credited with its link on the Credits screen
 * through credits/static.json). Names only, with the Spanish, French and Italian names Apple shows for the
 * novelty voices. Browsers often add a language in brackets ("Eddy (Spanish (Mexico))"), so the picker compares the
 * name before the first bracket.
 */

/** Apple's preloaded novelty voices, with their localised names. */
export const NOVELTY_VOICES: readonly string[] = [
  'Albert',
  'Bad News', 'Mauvaises nouvelles', 'Malas noticias', 'Brutte notizie',
  'Bahh',
  'Bells', 'Cloches', 'Campanas', 'Campane',
  'Boing',
  'Bubbles', 'Bulles', 'Burbujas', 'Bollicine',
  'Cellos', 'Violoncelles', 'Violonchelos', 'Violoncelli',
  'Good News', 'Bonnes nouvelles', 'Buenas noticias', 'Buone notizie',
  'Jester', 'Bouffon', 'Bufón', 'Giullare',
  'Organ', 'Orgue', 'Órgano', 'Organo',
  'Superstar', 'Superestrella',
  'Trinoids', 'Trinoïdes',
  'Whisper', 'Murmure', 'Susurro', 'Sussurro',
  'Wobble',
  'Zarvox',
];

/** Apple's Eloquence voices and old MacInTalk voices, and the eSpeak voices preloaded on ChromeOS. */
export const VERY_LOW_QUALITY_VOICES: readonly string[] = [
  'Eddy', 'Flo', 'Grandma', 'Grandpa', 'Jacques', 'Reed', 'Rocko', 'Sandy', 'Shelley',
  'Fred', 'Junior', 'Kathy', 'Ralph',
  'eSpeak Arabic', 'eSpeak Bulgarian', 'eSpeak Bengali', 'eSpeak Catalan', 'eSpeak Chinese (Mandarin, latin as English)',
  'eSpeak Czech', 'eSpeak Danish', 'eSpeak German', 'eSpeak Greek', 'eSpeak Spanish (Spain)', 'eSpeak Estonian',
  'eSpeak Finnish', 'eSpeak Gujarati', 'eSpeak Croatian', 'eSpeak Hungarian', 'eSpeak Indonesian', 'eSpeak Italian',
  'eSpeak Kannada', 'eSpeak Korean', 'eSpeak Lithuanian', 'eSpeak Latvian', 'eSpeak Malayalm', 'eSpeak Marathi',
  'eSpeak Malay', 'eSpeak Norwegian Bokmål', 'eSpeak Polish', 'eSpeak Portuguese (Brazil)', 'eSpeak Romanian',
  'eSpeak Russian', 'eSpeak Slovak', 'eSpeak Slovenian', 'eSpeak Serbian', 'eSpeak Swedish', 'eSpeak Swahili',
  'eSpeak Tamil', 'eSpeak Telugu', 'eSpeak Turkish', 'eSpeak Vietnamese (Northern)',
];

const fold = (s: string) => s.normalize('NFC').trim().toLowerCase();
const BLOCKED = new Set([...NOVELTY_VOICES, ...VERY_LOW_QUALITY_VOICES].map(fold));

/** True when a voice name, with or without its bracketed language, is on either list. */
export function isBlocked(name: string): boolean {
  const full = fold(name);
  if (BLOCKED.has(full)) return true;
  const base = full.split('(')[0]?.trim() ?? full;
  if (BLOCKED.has(base)) return true;
  // eSpeak voices also appear as "eSpeak <language>" with other spellings on some systems.
  return full.startsWith('espeak');
}
