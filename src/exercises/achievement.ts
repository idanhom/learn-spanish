/**
 * The earned-achievement line (VOI-06, teacher-voice "Feedback lines"): one line naming the task, for a first
 * production from memory (first attempt, no hint) or for an item whose last review was a miss and is now written
 * from memory. Warm style only, typed Spanish only (never recognition, meaning recall, dictation or tiles), at most
 * once per 10 trials. Pure.
 */
import { ACHIEVEMENT_GAP } from '../config';
import { AGAIN, GOOD } from '../scheduler/grades';
import type { Trial } from '../planner/types';
import type { AppEvent, Rating, Review } from '../store/events';
import type { FeedbackStyle } from './voice';

export type Achievement = 'first' | 'fixed';

export interface AchievementInput {
  style: FeedbackStyle;
  format: 'recognition' | 'recall';
  /** The answer was Spanish typed from memory (`writesSpanish`) */
  writes: boolean;
  /** The review's item id */
  item: string;
  /** The words and grammar points the trial recalls */
  targets?: readonly string[];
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

/**
 * True when the trial's answer is Spanish the learner types from a prompt that neither shows nor plays it: the
 * in-session form recall, a form or fix card, a cloze, a typed production. Typing an English meaning, typing what
 * was just heard (dictation, spot the word) and placing tiles are not "written from memory".
 */
export function writesSpanish(trial: Trial): boolean {
  const it = trial.item;
  if (it) return it.type === 'cloze' || (it.type === 'produce' && it.free !== true);
  if (trial.kind === 'intro_form') return true;
  return trial.kind === 'card' && (trial.direction === 'en_es_typed' || trial.direction === 'en_es_spoken' || trial.direction === 'image_es' || trial.direction === 'fix');
}

export function achievement(i: AchievementInput): Achievement | null {
  if (i.style !== 'warm' || i.format !== 'recall' || !i.writes) return null;
  if (i.attempts !== 1 || i.hinted || i.rating < GOOD) return null;
  if (i.lastAt !== null && i.trial - i.lastAt < ACHIEVEMENT_GAP) return null;
  const over = new Map<string, Rating>();
  for (const e of i.events) if (e.type === 'override') over.set(e.review, e.rating);
  const earlier = i.events.filter((e): e is Review => e.type === 'review' && e.item === i.item);
  const rating = (e: Review) => over.get(e.id) ?? e.rating;
  const last = earlier[earlier.length - 1];
  if (last && rating(last) === AGAIN) return 'fixed';
  // Earlier productions are typed Spanish too (skill writing): a meaning recall of the same word is not one.
  const wrote = (e: Review) => e.format === 'recall' && e.skill === 'writing' && e.attempts === 1 && !e.hinted && rating(e) >= GOOD;
  if (earlier.some(wrote)) return null;
  // S67: the same words written from memory under another item (a scene line, then a card) are no first either.
  const words = (i.targets ?? []).filter((x) => !x.startsWith('gr.'));
  const written = new Set(i.events.filter((e): e is Review => e.type === 'review' && wrote(e)).flatMap((e) => e.targets));
  return words.length > 0 && words.every((w) => written.has(w)) ? null : 'first';
}
