/**
 * Hooks the recorder fills in (checklist item 11, SPE-15 to SPE-17), so exercises do not import microphone code:
 * - `recorder`: the record button for speak items and personal-kit answers. It is set once src/recorder loads after
 *   first paint. While it is null, and inside it when there is no microphone or permission is refused, speak items
 *   use the "Say it aloud, then hear the model" path and production events carry `mic: false`.
 * - `comparer`: "Compare" after a recorded take (model, then the learner, loudness matched), with the 30-second
 *   note and the pinned notice with its unpin button.
 * Step runners for the story player and dialogues (part 3b) live in src/app/step-registry.ts.
 */
import { signal } from '@preact/signals';
import type { ComponentType } from 'preact';
import type { SpeakItem } from '../content/types';

export interface RecordedTake {
  /** Id in the `recordings` store */
  recording?: string;
  durMs?: number;
  mic: boolean;
  /** `track.getSettings()` of the attempt (SPE-16) */
  track?: object;
  /** The take stopped on its own at 30 seconds */
  capped?: boolean;
  /** Kept for then-and-now (SPE-17) */
  pin?: 'baseline' | 'first';
}

export interface RecorderProps {
  /** The speak item, or null for a personal-kit answer */
  item: SpeakItem | null;
  /** Item or kit question id stored with the recording */
  itemId?: string | undefined;
  /** Task type for pinning the first take (default: from the item); a dialogue turn passes the dialogue id */
  task?: string | undefined;
  /** The model's clip text (null when it is never voiced, such as a `{name}` model) */
  model: string | null;
  /** Called when the learner stops recording (or says it aloud without a microphone); the model then plays (MTH-01) */
  onRecorded: (take: RecordedTake) => void;
  /** When the take stops on its own (default: 30 seconds); longer for an introduction said to a person */
  maxMs?: number | undefined;
}

export interface CompareProps {
  take: RecordedTake;
  model: string | null;
  /** The button's words where there is no model to compare with ("Hear your take") */
  label?: string | undefined;
}

export const recorder = signal<ComponentType<RecorderProps> | null>(null);
export const comparer = signal<ComponentType<CompareProps> | null>(null);
