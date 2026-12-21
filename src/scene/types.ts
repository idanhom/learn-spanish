/**
 * A playable scene (trial on L1-U04): a small graph of beats. Lines, words and pictures lead to the learner's own
 * moves, and a move decides the next beat. What the learner writes down is kept as a fact, right or wrong, so a
 * later beat or scene can use it.
 */
import type { Item, Register } from '../content/types';
import type { Mood, Person } from './art/People';

interface Common {
  id: string;
  /** Who is in the picture from this beat on; absent: unchanged */
  people?: { who: Person; mood?: Mood }[];
  /** The paper is turned over: the learner answers from memory */
  form_covered?: boolean;
}

/** Someone speaks; Continue leads on. `by_ear`: the text waits for "Show text", because a detail is to be written down. */
export interface LineBeat extends Common { kind: 'line'; by_ear?: boolean; speaker: Person; es: string; en: string; register?: Register; mood?: Mood; next: string }
/** One or two English sentences that set the moment (GAM-05). */
export interface TellBeat extends Common { kind: 'tell'; text_en: string; next: string }
/** New words, met when the scene needs them. */
export interface WordsBeat extends Common { kind: 'words'; words: string[]; next: string }
/** An authored item inside the scene; a miss may lead elsewhere. */
export interface ItemBeat extends Common { kind: 'item'; item: Item; next: string; miss?: string; fact?: { field: string; value: string } }
/** The learner says something, by picking a line or typing it; the reply depends on what was said. */
export interface AskBeat extends Common {
  kind: 'ask';
  cue_en: string;
  input: 'pick' | 'type';
  options?: string[];
  expect: { patterns: string[]; next: string; flag?: string }[];
  /** Where an answer nobody understands leads */
  unclear: string;
  model_es: string;
  targets: string[];
}
/** The learner writes down a detail they heard. It is kept as written. */
export interface NoteBeat extends Common {
  kind: 'note';
  field: string;
  label_en: string;
  answers: string[];
  targets: string[];
  next: string;
  miss: string;
}
/** A fork on what was written or done before. */
export interface ForkBeat extends Common { kind: 'fork'; flag: string; yes: string; no: string }
export interface EndBeat extends Common { kind: 'end' }

export type Beat = LineBeat | TellBeat | WordsBeat | ItemBeat | AskBeat | NoteBeat | ForkBeat | EndBeat;

export interface PlayScene {
  /** `scn.<UNIT>.<slug>` */
  id: string;
  session: number;
  title_en: string;
  goal_en: string;
  start: string;
  /** The paper the learner fills in, by field */
  form?: { title_en: string; fields: { id: string; label_en: string }[] };
  /** What a choice led to, shown at the end */
  outcomes?: { flag: string; text_en: string }[];
  beats: Beat[];
}

/** What the learner did at a beat that waits for them. */
export type Move =
  | { type: 'done' }
  | { type: 'result'; correct: boolean }
  | { type: 'said'; text: string }
  | { type: 'wrote'; text: string };

export interface SceneState {
  at: string;
  /** Details as the learner wrote them, by field */
  facts: Record<string, string>;
  flags: string[];
  /** Beats passed, in order */
  path: string[];
}
