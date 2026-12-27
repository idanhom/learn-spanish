/**
 * The event log's types, from "Events and projections" in the architecture page. Every event is immutable;
 * everything else is rebuilt from the log (ARC-06). `Base` fields are set by the writer, never by callers.
 */

export type Rating = 1 | 2 | 3 | 4; // ts-fsrs Again, Hard, Good, Easy
export type Skill = 'listening' | 'reading' | 'speaking' | 'writing';
export type Strand = 'input' | 'output' | 'language' | 'fluency';
export type Level = 'scripted' | 'cued' | 'free';

export interface Base {
  id: string;
  type: string;
  ts: number;
  /** Scheduling day of `ts` (MEM-24) */
  day: string;
  dev: string;
  seq: number;
  app: string;
  schema: 1;
  session?: string;
}

export interface Review extends Base {
  type: 'review'; item: string; unit: string; targets: string[]; cards: string[];
  rating: Rating; ms: number; format: 'recognition' | 'recall'; skill: Skill; attempts: 1 | 2; hinted: boolean;
  check: string; answer?: string; spelling?: string[]; confusedWith?: string; rate: 1 | 0.85 | 0.75;
  captions: boolean; r?: number;
  context: 'lesson' | 'review' | 'echo' | 'episode' | 'check' | 'probe' | 'placeout' | 'extra';
}
export interface Override extends Base {
  type: 'override'; review: string; rating: 3 | 4; reason: 'my_answer_right' | 'too_easy'; answer?: string;
}
export interface Exposure extends Base {
  type: 'exposure'; items: string[];
  source: 'intro' | 'episode' | 'dialogue' | 'lookup' | 'prequestion' | 'speak' | 'deconstruction' | 'placeout' | 'grammar';
  ref: string; token?: string;
}
export interface SessionStart extends Base {
  type: 'session_start'; size: 'minimum' | 'short' | 'standard' | 'welcome' | 'extra'; dueCount: number;
}
export interface SessionEnd extends Base { type: 'session_end'; completed: boolean; ms: number; trials: number }
export interface Step extends Base {
  type: 'step'; unit?: string; n?: number; activity: string; kind: string; strand: Strand; ms: number;
  completed: boolean; context: 'unit' | 'replay' | 'reencounter' | 'check' | 'probe' | 'placeout' | 'review';
}
export interface Prediction extends Base { type: 'prediction'; episode: string; option: number; correct: boolean; carriers: string[] }
export interface Branch extends Base { type: 'branch'; episode: string; option: number; register?: string }
export interface Turn extends Base {
  type: 'turn'; dialogue: string; node: string; level: Level; input: 'choice' | 'typed' | 'spoken_self';
  /** intent id, 'unclear' or 'english' */
  text?: string; intent: string; attempt: number;
}
export interface DialogueRun extends Base {
  type: 'dialogue'; dialogue: string; context: 'task' | 'check' | 'rehearsal' | 'rerun';
  startLevel: Level; lowestLevel: Level; met: string[]; completed: boolean; unseen: boolean; spoken: boolean;
  /** Runs with captions off only (a check run, S13): true when the learner tapped "Show text" */
  captions?: boolean;
}
export interface Production extends Base {
  type: 'production'; item: string; mode: 'spoken' | 'typed'; recording?: string; durMs?: number;
  text?: string; self: 'yes' | 'partly' | 'not_yet' | null; rehearsal: boolean; free: boolean; mic: boolean; track?: object;
}
export interface ErrorEntry extends Base {
  type: 'error'; category: string; wrong: string; corrected: string; source: 'app' | 'tutor' | 'self'; ref: string; prompt?: string;
}
/** "just a typo" */
export interface ErrorDelete extends Base { type: 'error_delete'; error: string }
/** personal */
export interface Kit extends Base { type: 'kit'; question: string; text: string }
/** personal (MTH-11) */
export interface CardEdit extends Base { type: 'card_edit'; item: string; note?: string; example?: string }
export interface Mission extends Base {
  type: 'mission'; unit: string; minutes: number; partner: 'in_person' | 'remote' | 'solo'; outcome: string;
}
/** A conversation with a person, self-reported (ASM-24, ASM-25); `unit` is the unit whose pack it was prepared with. */
export interface Conversation extends Base {
  type: 'conversation'; minutes: number; partner: string; taskDone?: boolean; comprehensibility?: number; switches?: number;
  unit?: string;
}
export interface InputLog extends Base {
  type: 'input_log'; minutes: number; kind: 'video' | 'podcast' | 'reading' | 'other'; link?: string;
}
/** personal */
export interface Plan extends Base {
  type: 'plan'; ifThen?: { cue: string; place: string; action: string };
  obstacle?: { obstacle: string; response: string }; visions?: { scene: string; candos: string[]; moment?: string }[];
}
export interface Settings extends Base {
  type: 'settings'; retention?: number; dailyMinutes?: number; weeklyTarget?: number;
  planDays?: number[]; reminderTime?: string; learnerName?: string;
}
export interface FreshStart extends Base { type: 'fresh_start'; reason: 'week' | 'month' | 'gap' }
export interface SelfRate extends Base { type: 'selfrate'; cando: string; score: 1 | 2 | 3 }
export interface BackupDone extends Base { type: 'backup'; method: 'file' | 'share' | 'link'; events: number }

export type AppEvent =
  | Review | Override | Exposure | SessionStart | SessionEnd | Step | Prediction | Branch | Turn | DialogueRun
  | Production | ErrorEntry | ErrorDelete | Kit | CardEdit | Mission | Conversation | InputLog | Plan | Settings
  | FreshStart | SelfRate | BackupDone;

export type EventType = AppEvent['type'];

export const EVENT_TYPES: readonly EventType[] = [
  'review', 'override', 'exposure', 'session_start', 'session_end', 'step', 'prediction', 'branch', 'turn',
  'dialogue', 'production', 'error', 'error_delete', 'kit', 'card_edit', 'mission', 'conversation', 'input_log',
  'plan', 'settings', 'fresh_start', 'selfrate', 'backup',
];

/** Personal entries go into a backup only when the learner ticks "Include recordings and personal notes". */
export const PERSONAL_TYPES: readonly EventType[] = ['plan', 'kit', 'card_edit'];

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** What a caller passes to `append`: an event without the writer's fields (session stays optional). */
export type EventInput = DistributiveOmit<AppEvent, Exclude<keyof Base, 'type' | 'session'>>;

/** A finished piece of a lesson: a unit step, or a playable scene (S48; logged as a replay, which older versions ignore). */
export const isLessonStep = (e: AppEvent): boolean => e.type === 'step' && e.completed && (e.context === 'unit' || e.kind === 'scene');

/** Log order: `(ts, dev, seq)` (ARC-06). */
export function compareEvents(a: Base, b: Base): number {
  if (a.ts !== b.ts) return a.ts - b.ts;
  if (a.dev !== b.dev) return a.dev < b.dev ? -1 : 1;
  return a.seq - b.seq;
}

export function sortEvents<E extends Base>(events: readonly E[]): E[] {
  return [...events].sort(compareEvents);
}
