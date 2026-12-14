/**
 * The Spanish strings a renderer plays, chosen so each one is an audio key the validator voiced (src/audio/keys.ts):
 * the stimulus before answering, the model in feedback, and per-option clips. `error_options` are never voiced or
 * shown as a model (mechanics "Fields added after the first build"). Pure.
 */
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

/** Clip text for option `i`, or undefined when the option is not Spanish or is a deliberate error. */
export function optionAudio(item: Item, i: number): string | undefined {
  if (item.type === 'choice') {
    if (item.options_lang !== 'es' || (item.error_options ?? []).includes(i)) return undefined;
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
 * The voiced text of a lexeme: its audio phrase when it has one (S34: a short word is heard inside a phrase, never
 * alone), else its written form.
 */
export function lexemeAudio(lx: Lexeme): string {
  return lx.audio_es ?? lexemeText(lx);
}

/** True for Spanish options shown with a play button and `lang="es-MX"`. */
export function spanishOptions(item: Item): boolean {
  return (item.type === 'choice' || item.type === 'prequestion') && item.options_lang === 'es';
}
