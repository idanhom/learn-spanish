/** The dialogue turn on screen, for the `?debug=1` hook (verify-browser drives dialogues with it). */
import { signal } from '@preact/signals';

export interface ActiveTurn {
  dialogue: string;
  node: string;
  level: string;
  /** `model_es` with the learner's name filled */
  model: string;
  /** Scripted options in screen order; distractors are lines from other turns */
  options: { text: string; distractor: boolean }[];
}

export const activeTurn = signal<ActiveTurn | null>(null);
