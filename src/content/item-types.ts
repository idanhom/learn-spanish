/**
 * Item types, mirroring `$defs/item_*` of the skill's schemas/unit.schema.json by hand.
 * `Item` is a union discriminated on `type`.
 */
import type { Variant } from './course-types';

export type Skill = 'listening' | 'reading' | 'speaking' | 'writing';
export type Use = 'production' | 'recognition';
export type Cue =
  | 'person' | 'number' | 'gender' | 'tense' | 'aspect' | 'mood' | 'object' | 'agent' | 'register' | 'stress'
  | 'intonation' | 'question_word' | 'function_word';
export type PromptKind = 'situation' | 'picture' | 'question_es' | 'translate_en' | 'cue';
export type SpeakPromptKind = 'repeat' | PromptKind | 'personal';

interface ItemBase {
  /** `^it\.[A-Za-z0-9._-]+$` */
  id: string;
  targets: string[];
  skill?: Skill;
  /** At most 240 characters */
  explain_en?: string;
  /** How many pool voices say this item's Spanish (2 to 4; default 1). Read by the audio generator only */
  voices?: number;
}

export interface PrequestionItem extends ItemBase {
  type: 'prequestion';
  question_en: string;
  audio_es?: string;
  options: string[];
  answer: number;
  options_lang?: 'es' | 'en';
}

export interface ChoiceItem extends ItemBase {
  type: 'choice';
  skill: Skill;
  explain_en: string;
  variant?: Variant;
  use?: Use;
  humor?: boolean;
  prompt_en?: string;
  prompt_es?: string;
  /** Spanish played as the stimulus */
  audio_es?: string;
  options: string[];
  options_lang?: 'es' | 'en';
  answer: number;
  evaluation?: boolean;
  scored_listening?: boolean;
  /** Indexes of deliberately wrong Spanish options: text only, never voiced */
  error_options?: number[];
}

export interface StructuredInputItem extends ItemBase {
  type: 'structured_input';
  explain_en: string;
  stimulus_es: string;
  audio_only?: boolean;
  cue: Cue;
  question_en?: string;
  options: string[];
  answer: number;
}

export interface MysteryItem extends ItemBase {
  type: 'mystery';
  explain_en: string;
  stimulus_es: string;
  cue: Cue;
  /** Cast ids, `learner` or `group` */
  suspects: string[];
  answer: number;
  question_en?: string;
}

export interface ClozeItem extends ItemBase {
  type: 'cloze';
  explain_en: string;
  /** Holds one `___` */
  text_es: string;
  en?: string;
  answers: string[];
  hint_en?: string;
  prompt_kind?: PromptKind;
}

export interface BuildItem extends ItemBase {
  type: 'build';
  explain_en: string;
  target_es: string;
  en: string;
  distractors?: string[];
  prompt_kind?: PromptKind;
  situation_en?: string;
}

export interface ProduceItem extends ItemBase {
  type: 'produce';
  explain_en: string;
  prompt_kind: PromptKind;
  prompt: string;
  image?: string;
  answers: string[];
  free?: boolean;
}

export interface SpeakItem extends ItemBase {
  type: 'speak';
  prompt_kind: SpeakPromptKind;
  prompt: string;
  model_es: string;
  model_after?: boolean;
  rehearsal?: boolean;
  anchor?: boolean;
  planning_seconds?: number;
  free?: boolean;
  pseudo?: boolean;
  baseline?: boolean;
}

export interface DictationItem extends ItemBase {
  type: 'dictation';
  text_es: string;
  linking?: boolean;
}

export interface MinimalPairTrial {
  es: string;
  label: number;
  held_out?: boolean;
  gloss_en?: string;
}

export interface MinimalPairItem extends Omit<ItemBase, 'targets'> {
  type: 'minimal_pair';
  targets?: string[];
  explain_en: string;
  contrast: string;
  labels: string[];
  trials: MinimalPairTrial[];
}

export interface StressTapItem extends Omit<ItemBase, 'targets'> {
  type: 'stress_tap';
  targets?: string[];
  es: string;
  syllables: string[];
  stressed: number;
  pseudo?: boolean;
  audio_first?: boolean;
}

export interface SoundMatchItem extends Omit<ItemBase, 'targets'> {
  type: 'sound_match';
  targets?: string[];
  written_es: string;
  options_es: string[];
  answer: number;
  pseudo?: boolean;
  /**
   * Indexes of options that are invented spellings while the written word is real (hola against jola). The written
   * word then carries no "invented word" label. Checked by the validator; the engine only reads `pseudo`
   */
  pseudo_options?: number[];
}

export type DecodeTask = 'count_words' | 'mark_boundaries' | 'spot_linking' | 'spot_word';

export interface DecodeItem extends Omit<ItemBase, 'targets'> {
  type: 'decode';
  targets?: string[];
  text_es: string;
  task: DecodeTask;
  /** count_words: a number; the other tasks: text */
  answer: number | string;
  linking?: boolean;
}

export type Item =
  | PrequestionItem | ChoiceItem | StructuredInputItem | MysteryItem | ClozeItem | BuildItem | ProduceItem
  | SpeakItem | DictationItem | MinimalPairItem | StressTapItem | SoundMatchItem | DecodeItem;

export type ItemType = Item['type'];

export const ITEM_TYPES: readonly ItemType[] = [
  'prequestion', 'choice', 'structured_input', 'mystery', 'cloze', 'build', 'produce', 'speak', 'dictation',
  'minimal_pair', 'stress_tap', 'sound_match', 'decode',
];
