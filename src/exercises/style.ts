/**
 * The feedback style setting (VOI-20): Warm by default, or Brief. A UI preference in `learn-spanish-prefs`, like the
 * game-layer switches; it changes only the words around a correction, never what the correction carries (VOI-19).
 * Reached in 2 taps from any screen: the header's More menu, or Me then Settings.
 */
import { signal } from '@preact/signals';
import { readPrefs, writePrefs } from '../app/prefs';
import type { FeedbackStyle } from './voice';

export const feedbackStyle = signal<FeedbackStyle>(readPrefs().feedback === 'brief' ? 'brief' : 'warm');

export function setFeedbackStyle(style: FeedbackStyle): void {
  feedbackStyle.value = style;
  writePrefs({ feedback: style });
}
