/**
 * A playable scene (trial on L1-U04): a small graph of beats. Lines, words and pictures lead to the learner's own
 * moves, and a move decides the next beat. What the learner writes down is kept as a fact, right or wrong, so a
 * later beat or scene can use it.
 */
import type { Item, Register } from '../content/types';
import type { Mood, Person } from './art/People';
import type { MapPlace, Setting } from './art/places';

interface Common {
  id: string;
  /** Who is in the picture from this beat on; absent: unchanged */
  people?: { who: Person; mood?: Mood }[];
  /** The number on the door, in the `door` setting */
  door?: string;
  /** Where it happens from this beat on; absent: unchanged (the fonda at the start) */
  setting?: Setting;
  /** The paper is turned over: the learner answers from memory */
  form_covered?: boolean;
}

/**
 * Someone speaks; Continue leads on. `by_ear`: the text waits for "Show text", because a detail is to be written down.
 * `pattern`: the grammar this line offers (S62), the part of the line that shows it, and a sentence on why it is said here.
 */
export interface LineBeat extends Common {
  kind: 'line'; by_ear?: boolean; speaker: Person; es: string; en: string; register?: Register; mood?: Mood; next: string;
  pattern?: { id: string; mark: string; here_en?: string };
}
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
  /**
   * `targets`: the words this answer recalls, where the answers differ; else the beat's own. `also`: a right answer in
   * other words than the ones hoped for; it is never refused, and it is evidence only for its own `targets`.
   * `full`: such an answer is as complete and correct as the hoped one, so it gets the check (S63). `fits: false`: a
   * line to tap that is wrong here although the talk goes on. `unbroken`: a denial ("no soy"); its words stand with
   * no punctuation between them, so "No, soy yo" and "¡No! ¡Soy yo!" are not taken for it (S87).
   */
  expect: { patterns: string[]; next: string; flag?: string; targets?: string[]; also?: boolean; full?: boolean; fits?: boolean; unbroken?: boolean }[];
  /** A choice in the story: no line is better than another, so none is marked as right (S63) */
  choice?: boolean;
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
/** The learner goes somewhere, or says where somebody belongs: a tap on the map. Each place leads somewhere. */
export interface PlaceBeat extends Common {
  kind: 'place';
  cue_en: string;
  /** Who is put there; absent: the learner goes */
  who?: Person;
  expect: { place: MapPlace; next: string; flag?: string }[];
}
/** A short grammar note of the unit, once its forms were heard in the talk. */
export interface GrammarBeat extends Common { kind: 'grammar'; grammar: string; next: string }
/** A fork on what was written or done before. */
export interface ForkBeat extends Common { kind: 'fork'; flag: string; yes: string; no: string }
export interface EndBeat extends Common { kind: 'end' }

export type Beat = LineBeat | TellBeat | WordsBeat | ItemBeat | AskBeat | NoteBeat | PlaceBeat | GrammarBeat | ForkBeat | EndBeat;

export interface PlayScene {
  /** `scn.<UNIT>.<slug>` */
  id: string;
  session: number;
  title_en: string;
  goal_en: string;
  start: string;
  /** The paper the learner fills in, by field; `from`: the beat it lies on the table from (else once something is written) */
  form?: { title_en: string; from?: string; fields: { id: string; label_en: string }[] };
  /** What a choice led to, shown at the end */
  outcomes?: { flag: string; text_en: string }[];
  beats: Beat[];
}

/** What the learner did at a beat that waits for them. */
export type Move =
  | { type: 'done' }
  | { type: 'result'; correct: boolean }
  | { type: 'said'; text: string }
  | { type: 'wrote'; text: string }
  /** `text` is the id of a place on the map */
  | { type: 'went'; text: string };

export interface SceneState {
  at: string;
  /** Details as the learner wrote them, by field */
  facts: Record<string, string>;
  flags: string[];
  /** Beats passed, in order */
  path: string[];
  /** What the learner just said, and at which question: kept until they move on from the reply */
  said?: { beat: string; text: string } | undefined;
}
