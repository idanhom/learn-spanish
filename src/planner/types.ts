/**
 * Planner types: sessions, steps and trials. `plan(input)` returns a Session; a `Queue` orders the trials of one
 * step (app-architecture "Planner"). Everything here is plain data, so the shell can store and render it.
 */
import type {
  Activity, CardDirection, Dialogue, Episode, ErrandFamily, Grammar, Item, Lexeme, Scene, Unit, UnitId,
} from '../content/types';
import type { PlayScene } from '../scene/types';
import type { SchedulerState } from '../scheduler/replay';
import type { ForecastDay } from '../scheduler/forecast';
import type { AppEvent, Level, Strand } from '../store/events';

export type SessionSize = 'minimum' | 'short' | 'standard' | 'welcome' | 'extra';
export type TrialFormat = 'study' | 'recognition' | 'recall';

export type TrialKind =
  | 'present' // introduction screen, study only (VOC-08)
  | 'intro_recognition' // hear the clip, pick the meaning from 4
  | 'intro_meaning_audio' // typed meaning recall from audio
  | 'intro_meaning_text' // typed meaning recall from text
  | 'intro_form' // in-session form recall, grades no card
  | 'card' // a scheduler card (lexeme, grammar through an authored item, error fix)
  | 'item' // an authored item of an activity
  | 'contrast'; // generated contrast trial for a pair confused twice (VOC-13)

/** One trial the queue hands to the trial loop. */
export interface Trial {
  /** Unique within its queue */
  key: string;
  kind: TrialKind;
  /** Lexeme, grammar, error or item id: spacing (MEM-10) and per-session counts (MEM-11) */
  family: string;
  format: TrialFormat;
  /** False for unscored items (prequestion, speak, free produce, minimal-pair rounds): never re-queued */
  graded: boolean;
  /** Cards this trial grades; empty means logged with its targets only */
  cards: string[];
  targets: string[];
  card?: string;
  direction?: CardDirection | 'practice' | 'fix';
  /** The authored item shown (item trials, grammar cards) */
  item?: Item;
  lexeme?: Lexeme;
  unit?: UnitId;
  /** Grammar target or contrast category (MEM-16) */
  category?: string;
  /** Retrievability at plan time */
  r?: number;
  /** A hint is offered up front (MOT-22) */
  hinted?: boolean;
  /** False in the high accuracy band: no hints (MEM-23) */
  hints?: boolean;
  /** The item was introduced today */
  fresh?: boolean;
  spacer?: boolean;
  /** Times this trial was re-queued after a miss (MEM-09) */
  retry?: number;
  /** Queue constraints relaxed because nothing else could be shown */
  relaxed?: ('gap' | 'category' | 'study')[];
  /** Contrast pair (VOC-13) */
  pair?: [string, string];
  /** Review event context the trial loop writes */
  context?: 'lesson' | 'review' | 'echo' | 'episode' | 'check' | 'probe' | 'placeout' | 'extra';
}

/** How one activity runs as a session step (mechanics "Activity kinds as session steps"). */
export type StepRun =
  | { kind: 'prequestions'; items: Item[] }
  | { kind: 'episode'; episode: Episode; items: Item[] }
  | { kind: 'words'; lexemes: Lexeme[]; batches: Lexeme[][]; items: Item[] }
  | { kind: 'sound'; note?: string; items: Item[]; captions: false }
  /** `collapsible`: the note was shown before (MTH-19); `passed`: its point met MEM-20, so it opens collapsed (DEN-19) */
  | { kind: 'grammar'; grammar?: Grammar; collapsible: boolean; passed: boolean; items: Item[] }
  | { kind: 'decode' | 'dictation'; items: Item[] }
  /** `errand`: the conversation of an errand step (S42), never the anchor task */
  | { kind: 'task'; dialogue?: Dialogue; run: 'attempt' | 'repeat' | 'run'; context: 'task'; errand?: ErrandFamily }
  | { kind: 'fluency'; rounds: [Item[], Item[]] }
  | { kind: 'personal'; items: Item[]; kit: Unit['personal_kit'] }
  | { kind: 'deconstruction'; sentences: NonNullable<Unit['deconstruction']> }
  | { kind: 'review'; minutes: number; items: Item[] }
  | { kind: 'pretask'; dialogue?: Dialogue; items: Item[]; captions: true }
  | { kind: 'focus'; missed: MissedTurn[]; items: Item[] }
  | { kind: 'replay'; scenes: Scene[]; captions: true };

export interface MissedTurn {
  dialogue: string;
  node: string;
  model_es: string;
}

/** The step's title and "why this works" line (MOT-15): `why_en` or the `why.<kind>` key of en.json. */
export interface WhyLine {
  title_en?: string;
  why_en?: string;
  whyKey: string;
  /** Shown on first use, on tap afterwards */
  open: boolean;
}

export type ReencounterKind = 'episode' | 'dialogue' | 'grammar';

export interface Reencounter {
  kind: ReencounterKind;
  ref: string;
  unit: UnitId;
  /** 1, 2 or 3: the +1, +5 and +21 day windows (MEM-12) */
  stage: number;
}

export interface Probe {
  kind: 'episode' | 'unit';
  ref: string;
  unit: UnitId;
}

export type SessionStep =
  | { type: 'echo'; trials: Trial[] }
  | { type: 'review'; trials: Trial[] }
  | { type: 'reencounter'; re: Reencounter; episode?: Episode; dialogue?: Dialogue; level?: Level; grammar?: Grammar; items: Item[] }
  | { type: 'probe'; probe: Probe; trials: Trial[] }
  | { type: 'unit'; unit: UnitId; n: number; activity: Activity; strand: Strand; run: StepRun; why: WhyLine }
  | { type: 'check'; unit: UnitId; items: Item[]; free: Item[]; dialogue: string; placeout: boolean }
  /** The skip-ahead test (S45): its state comes from the log, so the step carries nothing */
  | { type: 'skip' }
  /** A playable scene (S48): finished, it completes its session of the unit */
  | { type: 'scene'; unit: UnitId; scene: PlayScene }
  | { type: 'listening'; unit: UnitId; episode: string; scene: Scene }
  /** A wrong prediction's carriers as retrieval trials at the end of the session (GAM-11); trials are built when it runs */
  | { type: 'carriers'; episode: string; carriers: string[] }
  | { type: 'close'; unit?: UnitId; mission?: Unit['mission']; lastOfUnit: boolean };

export interface NextSession {
  unit: Unit;
  n: number;
  title_en: string;
  open: boolean;
  /** First scheduling day the session opens, when held by `min_day_gap` */
  opensOn?: string;
}

export interface Release {
  release: boolean;
  reason?: 'budget' | 'accuracy';
  /** New cards the candidate session adds (a card count, feedback 99 d) */
  newCards: number;
  forecast: ForecastDay[];
  /** REVIEW_BUDGET_SHARE times the daily goal */
  limitMinutes: number;
  /** The session's own cards pass the limit on an empty schedule; released because the rest fits */
  oversized?: boolean;
}

export type FreshReason = 'week' | 'month' | 'gap';

export interface Session {
  size: SessionSize;
  steps: SessionStep[];
  /** Due cards at start, for `session_start`; the UI hides it in a welcome-back session (MOT-08) */
  dueCount: number;
  showDueCount: boolean;
  /** Keys under `planner.` in en.json, one neutral line each */
  notes: string[];
  next: NextSession | null;
  release: Release | null;
  freshStart: FreshReason | null;
  cap: number;
}

export interface PlanInput {
  now: number;
  events: readonly AppEvent[];
  /** Loaded units in course order */
  units: readonly Unit[];
  /** Scheduler state of `events`; rebuilt when absent */
  state?: SchedulerState;
  /** The learner's choice; default welcome after a gap, else standard */
  size?: SessionSize;
  /** The exercises of the next lesson, although it has a playable scene (S48) */
  classic?: boolean;
  secondsPerReview?: number;
  /** Seed for shuffles (fluency round 2, distractors) */
  seed?: string;
}
