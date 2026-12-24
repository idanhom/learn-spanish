/**
 * Types for content/units/<UNIT>.json, mirroring the skill's schemas/unit.schema.json by hand,
 * with every optional field. Course types live in course-types.ts and items in item-types.ts;
 * this module re-exports both so callers import from one place.
 */
import type { PlayScene } from '../scene/types';
import type { ErrandFamily, Provenance, UnitId, Variant } from './course-types';
import type { Item } from './item-types';

export type * from './course-types';
export type * from './item-types';

export type Register = 'tu' | 'usted' | 'ustedes' | 'none';
export type Strand = 'input' | 'output' | 'language' | 'fluency';
/** Lowercase token to English, for tokens no taught item covers (APP-07) */
export type Glosses = Record<string, string>;

export interface Cando {
  /** `cd.<UNIT>.<n>` */
  id: string;
  /** Starts with "Can " (the CEFR record for authors and reviewers) */
  text_en: string;
  /** What the learner sees: plain words to "you" (decision S29) */
  you_en: string;
  skill: 'listening' | 'reading' | 'speaking' | 'writing' | 'interaction';
  cefr: string;
  pcic: string;
  task?: string;
}

export interface AnchorTask {
  dialogue: string;
  goal_en: string;
  outcome_en: string;
  pass_en: string;
}

export interface UnitSession {
  n: number;
  title_en: string;
  /** Days after the previous session before this one unlocks */
  min_day_gap?: number;
}

export type FormTag = 'pres' | 'pret' | 'impf' | 'fut' | 'cond' | 'subj' | 'impsubj' | 'imper' | 'inf' | 'ger' | 'part' | 'perf';
export type Form = string | { f: string; t?: FormTag; p?: string };

export type Pos = 'noun' | 'verb' | 'adj' | 'adv' | 'pron' | 'det' | 'prep' | 'conj' | 'interj' | 'num' | 'phrase';
export type LexSet = 'numbers' | 'colors' | 'days' | 'months' | 'body' | 'kin' | 'clothing' | 'food' | 'weather';
export type CardDirection = 'audio_meaning' | 'text_meaning' | 'en_es_typed' | 'en_es_spoken' | 'image_es';

export interface Lexeme {
  /** `lx.<lemma>` or `ch.<slug>` */
  id: string;
  kind: 'word' | 'chunk';
  es: string;
  article?: 'el' | 'la' | 'los' | 'las';
  pos: Pos;
  gloss_en: string;
  forms?: Form[];
  freq_rank?: number | null;
  reason?: 'survival' | 'personal' | 'cognate' | 'topic' | 'latam';
  cognate: 'transparent' | 'partial' | 'none' | 'false_friend';
  false_friend_of?: string;
  concrete: boolean;
  image?: string;
  set?: LexSet;
  confusable_with?: string[];
  variant?: Variant;
  use?: 'production' | 'recognition';
  accent_critical?: boolean;
  speak?: boolean;
  function_en?: string;
  source?: 'frequency' | 'situational';
  session: number;
  cards?: CardDirection[];
  collocations?: string[];
  example?: { es: string; en: string };
  paradigm_unit?: UnitId;
  provenance?: Provenance;
  /** Feminine of a person noun pair: taught and voiced with the masculine */
  feminine?: string;
  /** A short use of the word, played after the word on the new-word card (S47); a chunk is heard in it instead of alone */
  audio_es?: string;
  /** English of `audio_es` */
  audio_en?: string;
  /** Ties an inflected form in `audio_es` to the headword */
  audio_note_en?: string;
  /** Listed forms that are also other common words, left out of the rank */
  rank_exclude?: string[];
}

export interface Grammar {
  /** `gr.<slug>` */
  id: string;
  kind: 'paradigm' | 'chunk_note' | 'contrast';
  title_en: string;
  explanation_en: string;
  contrast_note_en?: string;
  examples: { es: string; en: string; highlight?: string }[];
  session: number;
  why_en?: string;
  /** One line that restates the rule from a new angle, shown on its own line before practice (DEN-16, VOI-18) */
  essence_en?: string;
  /** A contrast English speakers find hard; the note opens by saying why (VOI-08) */
  hard?: boolean;
}

/** A small contrast that scene lines offer as a Grammar row (S62); content/patterns.json holds them all. */
export interface Pattern {
  /** `pt.<slug>` */
  id: string;
  /** The forms compared: "es · soy" */
  topic_es: string;
  /** An English counterpart, where the contrast is with English */
  topic_en?: string;
  /** Lines the course already voices, the difference marked */
  rows: { es: string; en: string; mark: string }[];
  /** Which form goes with what; shown until the note in `taught` was met */
  say_en: string;
  taught?: { unit: UnitId; grammar: string };
}

export interface PatternFile {
  schema: 1;
  patterns: Pattern[];
}

export type ActivityKind =
  | 'prequestions' | 'episode' | 'words' | 'sound' | 'grammar' | 'decode' | 'dictation' | 'task' | 'fluency'
  | 'personal' | 'deconstruction' | 'review' | 'pretask' | 'focus' | 'replay';

export interface Activity {
  /** `act.<UNIT>.<slug>` */
  id: string;
  kind: ActivityKind;
  session: number;
  strand: Strand;
  minutes: number;
  title_en?: string;
  why_en?: string;
  grammar?: string;
  dialogue?: string;
  /**
   * S42: the errand family of the step. On a `pretask` it marks the by-ear part of an errand step, on a `task`
   * its conversation; on the anchor task it only names the family the unit's task belongs to.
   */
  errand?: ErrandFamily;
  items?: Item[];
  /** Scene ids played again by a `replay` activity */
  scenes?: string[];
}

export interface Expect {
  intent: string;
  patterns: string[];
  sets?: string[];
  next: string;
  feedback_en?: string;
  /** Matches only when every listed success id is already set */
  requires?: string[];
}

export interface DialogueNode {
  id: string;
  speaker?: string;
  es?: string;
  en?: string;
  register?: Register;
  negotiation?: 'clarification' | 'confirmation' | 'comprehension_check';
  next?: string;
  learner?: boolean;
  expect?: Expect[];
  support?: { scripted: string[]; cued: string[] };
  model_es?: string;
  on_unclear?: string;
  on_english?: string;
  end?: boolean;
  targets?: string[];
  /** Patterns in the wrong register: replay on_unclear with a register hint, keep the turn open */
  wrong_register?: string[];
}

/** S42: a rare word of one conversation. It is glossed here, never a lexicon item and never scheduled. */
export interface CardWord {
  /** The word or short phrase as the conversation uses it, a noun with its article (la pimienta negra) */
  es: string;
  gloss_en: string;
  /** `openmoji:<CODE>`, only when one image names the word without help (VOC-09) */
  image?: string;
}

export interface Dialogue {
  /** `dlg.<UNIT>.<slug>` */
  id: string;
  kind: 'roleplay' | 'info_gap' | 'decision';
  two_way: boolean;
  title_en: string;
  goal_en: string;
  setup_en?: string;
  success: { id: string; text_en: string }[];
  partner: string;
  start: string;
  nodes: DialogueNode[];
  glosses?: Glosses;
  /** S42: 1 to 6 card words, shown before the run and one tap away during it */
  card?: CardWord[];
}

export interface Line {
  speaker: string;
  es: string;
  en: string;
  register?: Register;
  to?: string;
  variant?: Variant;
  image?: string;
}

export interface Scene {
  id: string;
  image?: string;
  caption_en?: string;
  lines: Line[];
}

export interface Episode {
  /** `ep.<UNIT>` */
  id: string;
  title_es: string;
  setting: string;
  characters: string[];
  picture_supported: boolean;
  answers_previous_en?: string;
  /** What happened here, for a learner who skipped the unit (S45) */
  recap_en?: string;
  prediction: { question_en: string; options: string[]; answer: number; carriers: string[] };
  scenes: Scene[];
  branch?: {
    after_scene: string;
    prompt_en: string;
    options: { label_es: string; register?: Register; lines: Line[]; targets: string[] }[];
  };
  questions: Item[];
  open_question_en: string;
  glosses?: Glosses;
}

export type ReviewRecord =
  | 'pending'
  | { date: string; result: 'pass' | 'fail'; major: number; minor: number; seeded_caught: string; report?: string; text_sha?: string };

export interface Unit {
  schema: 1;
  id: UnitId;
  stage: string;
  title: string;
  situation_en: string;
  scene_es: string;
  setting?: string;
  cando: Cando[];
  anchor_task: AnchorTask;
  sessions: UnitSession[];
  lexicon: Lexeme[];
  grammar: Grammar[];
  activities: Activity[];
  dialogues: Dialogue[];
  episode: Episode;
  /** Trial (S48): playable scenes beside the sessions */
  play?: { scenes: PlayScene[]; /** Choices (flags) that later units may bring back (S52); every other one ends with the unit */ remembers?: string[] };
  personal_kit: { id: string; question_es: string; frame_es: string; en: string; register?: Register }[];
  mission: { text_en: string; log_prompt_en: string; chunks?: string[] };
  check: {
    items: Item[]; free_response: Item[]; cando_task: string; pass_ratio?: number;
    /** The unit's questions in the skip-ahead test, in order (S45) */
    skip?: { core: string[]; reserve: string[] };
  };
  prep_pack?: {
    cando: string[];
    chunks: string[];
    self_intro_es: string;
    questions_es: string[];
    partner_card_en: string;
    debrief_en: string;
  };
  deconstruction?: { es: string; interlinear: string; en: string; shows_en: string }[];
  glosses?: Glosses;
  provenance?: Provenance;
  review: {
    spanish_reviewer: ReviewRecord;
    pedagogy_reviewer: ReviewRecord;
    /** S6: pending until a native speaker signs; waived when the owner made AI review final. */
    native: 'pending' | 'waived' | { reviewer: string; date: string };
    voice_reviewer?: ReviewRecord;
  };
  /** Forms of words taught in earlier units, added when this unit teaches them (VOC-03) */
  form_updates?: { id: string; forms: Form[]; note_en?: string }[];
}
