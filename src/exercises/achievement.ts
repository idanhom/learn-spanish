/**
 * The earned-achievement line (VOI-06, teacher-voice "Feedback lines"): one line naming the task, for a first
 * production from memory (first attempt, no hint) or for an item whose last review was a miss and is now written
 * from memory. Warm style only, recall items only (never recognition), at most once per 10 trials. Pure.
 */
import { ACHIEVEMENT_GAP } from '../config';
import { AGAIN, GOOD } from '../scheduler/grades';
import type { AppEvent, Rating, Review } from '../store/events';
import type { FeedbackStyle } from './voice';

export type Achievement = 'first' | 'fixed';

export interface AchievementInput {
  style: FeedbackStyle;
  format: 'recognition' | 'recall';
  /** The review's item id */
  item: string;
  rating: Rating;
  attempts: 1 | 2;
  hinted: boolean;
  /** The log before this trial */
  events: readonly AppEvent[];
  /** Trials answered in this session before this one */
  trial: number;
  /** The trial count when the last line showed, null when none has */
  lastAt: number | null;
}

export function achievement(i: AchievementInput): Achievement | null {
  if (i.style !== 'warm' || i.format !== 'recall') return null;
  if (i.attempts !== 1 || i.hinted || i.rating < GOOD) return null;
  if (i.lastAt !== null && i.trial - i.lastAt < ACHIEVEMENT_GAP) return null;
  const over = new Map<string, Rating>();
  for (const e of i.events) if (e.type === 'override') over.set(e.review, e.rating);
  const earlier = i.events.filter((e): e is Review => e.type === 'review' && e.item === i.item);
  const rating = (e: Review) => over.get(e.id) ?? e.rating;
  const last = earlier[earlier.length - 1];
  if (last && rating(last) === AGAIN) return 'fixed';
  const produced = earlier.some((e) => e.format === 'recall' && e.attempts === 1 && !e.hinted && rating(e) >= GOOD);
  return produced ? null : 'first';
}
