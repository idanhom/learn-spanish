/**
 * The Spanish strings a renderer plays, chosen so each one is an audio key the validator voiced (src/audio/keys.ts):
 * the stimulus before answering, the model in feedback, and per-option clips. `error_options` are never voiced or
 * shown as a model (mechanics "Fields added after the first build"). Pure.
 */
import { fold, nfc } from '../content/text';
import type { ChoiceItem, Item, Lexeme } from '../content/types';

const fillBlank = (s: string, w: string) => s.split('___').join(w);

/** The choice prompt as voiced: with a blank, completed by the right option when options are Spanish. */
export function choicePromptAudio(item: ChoiceItem): string | undefined {
  const p = item.prompt_es;
  if (!p) return undefined;
  if (!p.includes('___')) return p;
  return item.options_lang === 'es' ? fillBlank(p, item.options[item.answer] ?? '') : fillBlank(p, ' ');
}

/** What plays as the stimulus, before answering (listening items, typed prompts in Spanish). */
export function stimulusAudio(item: Item): string | undefined {
  switch (item.type) {
    case 'choice':
      return item.audio_es;
    case 'prequestion':
      return item.audio_es;
    case 'structured_input':
    case 'mystery':
      return item.stimulus_es;
    case 'dictation':
    case 'decode':
      return item.text_es;
    case 'produce':
    case 'speak':
      return item.prompt_kind === 'question_es' ? item.prompt : undefined;
    case 'stress_tap':
      return item.es;
    default:
      return undefined;
  }
}

/** The model shown and played in feedback (MEM-08): the full Spanish answer. */
export function modelAudio(item: Item): string | undefined {
  switch (item.type) {
    case 'cloze':
      return fillBlank(item.text_es, item.answers[0] ?? '');
    case 'produce':
      return item.answers[0];
    case 'build':
      return item.target_es;
    case 'speak':
      return item.model_es;
    case 'choice':
      return item.audio_es ?? choicePromptAudio(item) ?? optionAudio(item, item.answer);
    case 'structured_input':
    case 'mystery':
      return item.stimulus_es;
    case 'dictation':
    case 'decode':
      return item.text_es;
    case 'stress_tap':
      return item.es;
    case 'sound_match':
      return item.options_es[item.answer];
    default:
      return undefined;
  }
}

const STRONG = 'aeoáéó';
const VOWEL = 'aeiouáéíóúü';
const ACCENTED = 'áéíóú';

/** The syllable (0 from the start) that carries the stress of one word: its written accent, else the default rule. */
function stressedSyllable(word: string): number {
  const w = nfc(word).toLowerCase().replace(/[^a-záéíóúüñ]/gu, '');
  let syllables = 0;
  let accent = -1;
  for (let i = 0; i < w.length; i++) {
    const c = w.charAt(i);
    if (!VOWEL.includes(c)) continue;
    const prev = i > 0 ? w.charAt(i - 1) : '';
    // A new syllable unless this vowel glides with the one before it (one of them weak and unaccented).
    const glide = VOWEL.includes(prev) && !(STRONG.includes(prev) && STRONG.includes(c)) && !'íú'.includes(prev) && !'íú'.includes(c);
    if (!glide) syllables += 1;
    if (ACCENTED.includes(c)) accent = syllables - 1;
  }
  if (accent >= 0) return accent;
  const last = fold(w).slice(-1);
  return 'aeiouns'.includes(last) ? Math.max(0, syllables - 2) : Math.max(0, syllables - 1);
}

/**
 * True when two words sound the same said on their own: the same letters apart from a written accent or a capital,
 * and the stress on the same syllable. Si and sí, que and qué, cuando and cuándo: a word that is named is always
 * stressed, so the accent cannot be heard. Papa and papá, hablo and habló differ in where the stress falls.
 */
export function sameCitedSound(a: string, b: string): boolean {
  // One word each, and the same punctuation: "¿Cómo?" against "Como." or a question against a statement differ in melody.
  const fa = fold(a.trim());
  if (/\s/u.test(fa) || !/[a-zñ]/u.test(fa)) return false;
  return fa === fold(b.trim()) && stressedSyllable(a) === stressedSyllable(b);
}

/**
 * Clip text for option `i`, or undefined when the option is not Spanish, is a deliberate error, or sounds the same
 * as another option of the item (a tilde-only pair: the item is about the written form, and a play button on each
 * would suggest a difference the ear cannot find; the completed sentence plays after the answer).
 */
export function optionAudio(item: Item, i: number): string | undefined {
  if (item.type === 'choice') {
    if (item.options_lang !== 'es' || (item.error_options ?? []).includes(i)) return undefined;
    const own = item.options[i] ?? '';
    if (item.options.some((o, k) => k !== i && sameCitedSound(o, own))) return undefined;
    return item.options[i];
  }
  if (item.type === 'sound_match') return item.options_es[i];
  return undefined;
}

/** The written form of a lexeme: article plus lemma, with the feminine of a person pair. */
export function lexemeText(lx: Lexeme): string {
  const base = lx.article ? `${lx.article} ${lx.es}` : lx.es;
  return lx.feminine ? `${base}, la ${lx.feminine}` : base;
}

/**
 * The clip text of a lexeme wherever the learner is asked about it: a word is its written form, which the player
 * puts in the carrier (S47: "La palabra es: ser."), so what is heard always holds the word on screen. A chunk that is
 * too short to voice alone plays its audio phrase.
 */
export function lexemeAudio(lx: Lexeme): string {
  return lx.kind === 'word' ? lexemeText(lx) : (lx.audio_es ?? lexemeText(lx));
}

/** Words that sound like another common word when they are named: el and él, si and sí, que and qué. */
const NAMED_ALIKE = new Set(['el', 'tu', 'mi', 'si', 'te', 'se', 'de', 'mas', 'que', 'cual', 'quien', 'como', 'cuando', 'cuanto', 'donde', 'solo']);

/** False when the ear cannot tell the word from another one, so a listening card shows its text (S47). */
export function knownByEar(lx: Lexeme): boolean {
  return !(lx.kind === 'word' && !lx.article && NAMED_ALIKE.has(fold(lx.es)));
}

/**
 * What plays after a right typed answer. The model itself plays the model's clip text, which for a short word is not
 * the word alone (S34). Another accepted sentence plays its own clip. A gap's answer, where the model is the whole
 * sentence and not one of the answers, plays the sentence.
 */
export function answerAudio(matched: string | null, model: string, modelAudio: string, accepted: readonly string[]): string {
  return matched !== null && matched !== model && accepted.includes(model) ? matched : modelAudio;
}

/** True for Spanish options shown with a play button and `lang="es-MX"`. */
export function spanishOptions(item: Item): boolean {
  return (item.type === 'choice' || item.type === 'prequestion') && item.options_lang === 'es';
}

/** True when a sound item plays an invented word: the whole item (`pseudo`) or some of its options (`pseudo_options`). */
export function hasInvented(item: { pseudo?: boolean | undefined; pseudo_options?: readonly number[] | undefined }): boolean {
  return item.pseudo === true || (item.pseudo_options?.length ?? 0) > 0;
}
