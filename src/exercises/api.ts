/**
 * What the trial loop gives each renderer (mechanics "The trial loop"). A renderer shows the prompt, takes the
 * answer, runs the pure checks, then reports: `say` for a correction in the learner's feedback style (`feedback`
 * for anything else in the status panel), `settle` for a graded trial (one review, committed before the next trial
 * renders, ARC-06), `finish` for an unscored one, `write` for other events (exposure, production, kit). The loop
 * then offers Next, Why?, "My answer is right" and "Too easy".
 */
import type { ComponentChildren } from 'preact';
import type { PlaybackRate } from '../app/prefs';
import type { LexiconIndex } from '../content/lexicon';
import type { Unit } from '../content/types';
import type { Trial } from '../planner/types';
import type { AppEvent, EventInput } from '../store/events';
import type { ReviewFields } from './review';
import type { FeedbackInput, FeedbackStyle } from './voice';

export type Tone = 'correct' | 'prompt' | 'model' | 'info';

export interface FeedbackView {
  tone: Tone;
  /** Words, always (never colour alone, ARC-28) */
  message: string;
  /** The Spanish shown: the right answer or the full model (MEM-08) */
  spanish?: string | undefined;
  /** Clip to play with it, once, after the learner's answer (MTH-01) */
  audio?: string | undefined;
  voice?: string | undefined;
  /** No "no audio yet" note when the clip is missing (prequestion options) */
  quiet?: boolean | undefined;
  notes?: string[] | undefined;
  /** `explain_en`: shown with the model, behind "Why?" after a correct answer */
  explain?: string | undefined;
  detail?: ComponentChildren;
  /** The learner gets another try (a prompt keeps the answer hidden) */
  retry?: boolean | undefined;
  /** `message` is a text of the course (the item's hint), so its mentions show (S64); never set with a typed answer in it */
  authored?: boolean | undefined;
}

/** A graded result. `typed` offers "My answer is right" when it is wrong. */
export type Settle = Omit<ReviewFields, 'ms' | 'rate'> & { typed?: boolean };

export interface TrialEnv {
  unit: Unit | undefined;
  lexicon: LexiconIndex | null;
  /** Earlier reviews of this item (LIS-25) */
  rotation: number;
  /** Slow-down allowed (off in checks and scored listening, LIS-21) */
  slow: boolean;
  /** Captions hidden for the whole step (sound steps, checks: LIS-24, S13) */
  hideText: boolean;
  /** A unit check or place-out: natural speed, no hints */
  check: boolean;
  /** One attempt a question, with "I don't know" on each (the skip-ahead test, S45) */
  single: boolean;
  learnerName: string;
  seed: string;
  /** The step's activity or reference id, the `ref` of exposures */
  stepRef: string;
  /** Fluency round 2: no planning, the model only on tap (SLA-03) */
  round?: 1 | 2 | undefined;
  seen: Set<string>;
  events: readonly AppEvent[];
  /** Warm or Brief (VOI-20) */
  style: FeedbackStyle;
}

export interface TrialApi {
  trial: Trial;
  env: TrialEnv;
  feedback(v: FeedbackView | null): void;
  /** A correction composed in the learner's feedback style (src/exercises/voice.ts) */
  say(i: FeedbackInput): void;
  /** The trial's final graded result: writes its review */
  settle(s: Settle): void;
  /** One more review inside the trial (a minimal-pair round writes one per sub-trial) */
  review(s: Settle): Promise<string | null>;
  /** An unscored trial is done */
  finish(o?: { correct?: boolean }): void;
  write(e: EventInput): Promise<void>;
  /** The rate a clip plays at now: 1 where slow-down is off */
  rate(): PlaybackRate;
  /** Write a lookup exposure for a tapped token (APP-07) */
  lookup(items: string[], token: string): void;
}

export interface RendererProps {
  api: TrialApi;
}
