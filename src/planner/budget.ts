/**
 * Review cap (MEM-13), accuracy band (MEM-23, MOT-22) and the release of new material (S17, MEM-22 as changed).
 */
import {
  ACCURACY_HIGH, ACCURACY_HIGH_WINDOW, ACCURACY_LOW, ACCURACY_WINDOW, DAILY_MINUTES_DEFAULT, REVIEW_BUDGET_SHARE,
  REVIEW_CAP_DEFAULT, REVIEW_CAP_MIN_ACTIVE_DAYS, REVIEW_CAP_WINDOW_DAYS, STRUGGLE_BELOW, STRUGGLE_WINDOW,
} from '../config';
import { forecast, type ForecastOptions } from '../scheduler/forecast';
import type { Card } from '../scheduler/fsrs';
import type { Release } from './types';

export type Band = 'low' | 'ok' | 'high';

/** Share correct over the last `window` first attempts; null with fewer than `window` trials. */
export function rollingAccuracy(firstAttempts: readonly boolean[], window: number): number | null {
  if (firstAttempts.length < window) return null;
  const last = firstAttempts.slice(-window);
  return last.filter(Boolean).length / window;
}

/**
 * MEM-23: below 75% over the last 20 graded trials, pause introductions and add recognition trials; above 92% over
 * the last 40, prefer recall formats and drop hints. With fewer trials than a window, that side does not apply.
 */
export function accuracyBand(firstAttempts: readonly boolean[]): Band {
  const low = rollingAccuracy(firstAttempts, ACCURACY_WINDOW);
  if (low !== null && low < ACCURACY_LOW) return 'low';
  const high = rollingAccuracy(firstAttempts, ACCURACY_HIGH_WINDOW);
  if (high !== null && high > ACCURACY_HIGH) return 'high';
  return 'ok';
}

/** MOT-22: the last 10 graded trials are below 60%. */
export function struggling(firstAttempts: readonly boolean[]): boolean {
  const acc = rollingAccuracy(firstAttempts, STRUGGLE_WINDOW);
  return acc !== null && acc < STRUGGLE_BELOW;
}

/**
 * MEM-13: the learner's normal load, the median of graded reviews per active day over the last 14 active days
 * before today; 60 until 5 such days exist. The rest stays due.
 */
export function reviewCap(gradedPerDay: ReadonlyMap<string, number>, today: string): number {
  const days = [...gradedPerDay].filter(([d, n]) => d < today && n > 0).sort(([a], [b]) => (a < b ? -1 : 1));
  if (days.length < REVIEW_CAP_MIN_ACTIVE_DAYS) return REVIEW_CAP_DEFAULT;
  const counts = days.slice(-REVIEW_CAP_WINDOW_DAYS).map(([, n]) => n).sort((a, b) => a - b);
  const mid = Math.floor(counts.length / 2);
  const median = counts.length % 2 ? (counts[mid] as number) : ((counts[mid - 1] as number) + (counts[mid] as number)) / 2;
  return Math.max(1, Math.round(median));
}

export interface ReleaseInput {
  cards: Iterable<Card>;
  /** New cards the candidate unit session adds */
  newCards: number;
  now: number;
  dailyMinutes?: number;
  secondsPerReview?: number;
  retention?: number;
  firstAttempts: readonly boolean[];
  /** Those of `cards` that are skipped words not reviewed yet (S46) */
  placed?: ReadonlySet<Card>;
}

/**
 * S17: release when every one of the next 7 days of the forecast, with the candidate session's new cards added,
 * stays at or below REVIEW_BUDGET_SHARE times the daily goal. Also hold while rolling accuracy is under 75%
 * (MEM-23). A session without new cards is always released: there is nothing to hold.
 * Oversized sessions: when the candidate's cards alone, on an empty schedule, already pass the limit, waiting can
 * never make them fit, so such a session is released once the forecast without it stays within the limit
 * (`oversized: true`; skill feedback 100). Otherwise S17 applies as written.
 */
export function releaseDecision(input: ReleaseInput): Release {
  const daily = input.dailyMinutes ?? DAILY_MINUTES_DEFAULT;
  const limitMinutes = REVIEW_BUDGET_SHARE * daily;
  const opts: ForecastOptions = {};
  if (input.placed) opts.placed = input.placed;
  if (input.retention !== undefined) opts.retention = input.retention;
  if (input.secondsPerReview !== undefined) opts.secondsPerReview = input.secondsPerReview;
  const cards = [...input.cards];
  const days = forecast(cards, input.newCards, input.now, opts);
  const base: Release = { release: true, newCards: input.newCards, forecast: days, limitMinutes };
  if (input.newCards === 0) return base;
  if (accuracyBand(input.firstAttempts) === 'low') return { ...base, release: false, reason: 'accuracy' };
  const over = (f: readonly { minutes: number }[]) => f.some((d) => d.minutes > limitMinutes + 1e-9);
  if (!over(days)) return base;
  const alone = forecast([], input.newCards, input.now, opts);
  if (over(alone) && !over(forecast(cards, 0, input.now, opts))) return { ...base, oversized: true };
  return { ...base, release: false, reason: 'budget' };
}
