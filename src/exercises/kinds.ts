/**
 * The nine kinds of exercise the learner meets (S58). The content keeps two finer types, because the checks of the
 * course need them: an ending item (`structured_input`) is a choice with one tested cue (GRM-04), and a `sound_match`
 * goes from spelling to sound (SYL-03). On screen they are the choice and the sound exercise. Pure.
 */
import type { ChoiceItem, ItemType, StructuredInputItem } from '../content/types';

export type ExerciseKind = Exclude<ItemType, 'structured_input' | 'sound_match'>;

export function kindOf(type: ItemType): ExerciseKind {
  if (type === 'structured_input') return 'choice';
  return type === 'sound_match' ? 'minimal_pair' : type;
}

/** What the one Pick screen shows above its options. */
export interface PickView {
  /** Spanish that plays when the exercise opens */
  heard?: string;
  /** Spanish to read, voiced only after the answer */
  read?: string;
  /** The text of `heard` stays hidden until the answer */
  hidden: boolean;
  question?: string;
}

export function pickView(item: ChoiceItem | StructuredInputItem, hideText: boolean): PickView {
  if (item.type === 'structured_input') {
    const v: PickView = { heard: item.stimulus_es, hidden: item.audio_only === true || hideText };
    if (item.question_en) v.question = item.question_en;
    return v;
  }
  // A reading prompt has no audio before the answer, so it always shows: hidden, nothing would be left to answer.
  const v: PickView = { hidden: item.audio_es !== undefined || item.scored_listening === true };
  if (item.audio_es !== undefined) v.heard = item.audio_es;
  if (item.prompt_es !== undefined) v.read = item.prompt_es;
  if (item.prompt_en) v.question = item.prompt_en;
  return v;
}
