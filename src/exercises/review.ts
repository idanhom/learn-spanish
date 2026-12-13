/**
 * The `review` event of a trial (app-architecture "Events and projections", mechanics "Item results to cards").
 * One review per graded trial, committed before the next trial renders (ARC-06). The planner chose the cards;
 * `targets` always go on the event so per-target counts work when no card was graded (VOC-06, VOC-07). The skill
 * comes from the item (its own `skill` wins) or the card direction. Pure.
 */
import type { Item, Skill } from '../content/types';
import type { Trial } from '../planner/types';
import type { EventInput, Rating } from '../store/events';
import type { PlaybackRate } from '../app/prefs';

/** Default skill of an item type (mechanics table "Item results to cards"). */
export function defaultSkill(item: Item): Skill {
  switch (item.type) {
    case 'choice':
      return item.audio_es !== undefined ? 'listening' : 'reading';
    case 'structured_input':
      return item.audio_only ? 'listening' : 'reading';
    case 'mystery':
      return 'reading';
    case 'cloze':
    case 'produce':
    case 'build':
      return 'writing';
    case 'dictation':
    case 'decode':
    case 'minimal_pair':
    case 'sound_match':
      return 'listening';
    case 'stress_tap':
      return item.audio_first ? 'listening' : 'reading';
    case 'speak':
      return 'speaking';
    case 'prequestion':
      return 'reading';
  }
}

const DIRECTION_SKILL: Record<string, Skill> = {
  audio_meaning: 'listening', text_meaning: 'reading', en_es_typed: 'writing', en_es_spoken: 'writing', image_es: 'writing', fix: 'writing',
};
const KIND_SKILL: Partial<Record<Trial['kind'], Skill>> = {
  present: 'reading', intro_recognition: 'listening', intro_meaning_audio: 'listening', intro_meaning_text: 'reading', intro_form: 'writing',
  contrast: 'listening',
};

export function skillOf(trial: Trial): Skill {
  if (trial.item) return trial.item.skill ?? defaultSkill(trial.item);
  if (trial.kind === 'card' && trial.direction) return DIRECTION_SKILL[trial.direction] ?? 'reading';
  return KIND_SKILL[trial.kind] ?? 'reading';
}

/** The review's `item`: the authored item, else the card, else the family (contrast and intro trials). */
export function reviewItem(trial: Trial): string {
  return trial.item?.id ?? (trial.kind === 'card' && trial.card ? trial.card : trial.family);
}

export interface ReviewFields {
  rating: Rating;
  attempts: 1 | 2;
  hinted: boolean;
  /** Checker result (`exact` ... `wrong`), `correct` for a tapped option, `skip` for "Show me" */
  check: string;
  ms: number;
  rate: PlaybackRate;
  captions: boolean;
  answer?: string | undefined;
  spelling?: readonly string[] | undefined;
  confusedWith?: string | undefined;
  /** Sub-trial item, such as `<id>#<index>` for a minimal-pair trial */
  item?: string | undefined;
  cards?: readonly string[] | undefined;
  skill?: Skill | undefined;
  format?: 'recognition' | 'recall' | undefined;
}

export function reviewInput(trial: Trial, f: ReviewFields, session?: string): EventInput {
  const e: Extract<EventInput, { type: 'review' }> = {
    type: 'review', item: f.item ?? reviewItem(trial), unit: trial.unit ?? '', targets: [...trial.targets],
    cards: [...(f.cards ?? trial.cards)], rating: f.rating, ms: Math.max(0, Math.round(f.ms)),
    format: f.format ?? (trial.format === 'recall' ? 'recall' : 'recognition'), skill: f.skill ?? skillOf(trial), attempts: f.attempts,
    hinted: f.hinted, check: f.check, rate: f.rate, captions: f.captions, context: trial.context ?? 'lesson',
  };
  if (f.answer !== undefined) e.answer = f.answer;
  if (f.spelling?.length) e.spelling = [...f.spelling];
  if (f.confusedWith) e.confusedWith = f.confusedWith;
  if (trial.r !== undefined) e.r = trial.r;
  if (session) e.session = session;
  return e;
}
