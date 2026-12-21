/**
 * Review forecast (S17, MEM-03): review minutes per scheduling day for the next `days` days. Each card is
 * replayed forward with Good and fuzz off; reviews are counted per scheduling day and multiplied by the learner's
 * median seconds per review over the last 200 reviews (default 10 s) plus 4 s of feedback.
 * `extraNew` adds that many new cards introduced now (a candidate unit session); their same-day learning steps
 * are part of the lesson, so only their reviews from the next scheduling day on are counted.
 */
import {
  FORECAST_DAYS, FORECAST_DEFAULT_REVIEW_SECONDS, FORECAST_FEEDBACK_SECONDS, FORECAST_MEDIAN_WINDOW, RETENTION_DEFAULT,
} from '../config';
import { addDays, dayStartOf, schedulingDay } from '../core/day';
import { sortEvents, type AppEvent } from '../store/events';
import { gradeCard, newCard, type Card } from './fsrs';
import { EASY, GOOD } from './grades';

export interface ForecastDay {
  day: string;
  reviews: number;
  minutes: number;
}

export interface ForecastOptions {
  days?: number;
  retention?: number;
  /** Median seconds per review; default from `medianReviewSeconds` or 10 */
  secondsPerReview?: number;
  /** Cards of skipped words not reviewed yet: their first Good counts as Easy (S46) */
  placed?: ReadonlySet<Card>;
}

/** Median response time in seconds over the last 200 review events (place-out answers left out), 10 s with none. */
export function medianReviewSeconds(events: readonly AppEvent[]): number {
  const ms = sortEvents(events)
    .filter((e) => e.type === 'review' && e.context !== 'placeout')
    .slice(-FORECAST_MEDIAN_WINDOW)
    .map((e) => (e.type === 'review' ? e.ms : 0))
    .sort((a, b) => a - b);
  if (!ms.length) return FORECAST_DEFAULT_REVIEW_SECONDS;
  const mid = Math.floor(ms.length / 2);
  const median = ms.length % 2 ? (ms[mid] as number) : ((ms[mid - 1] as number) + (ms[mid] as number)) / 2;
  return median / 1000;
}

export function forecast(cards: Iterable<Card>, extraNew: number, now: number, opts: ForecastOptions = {}): ForecastDay[] {
  const days = opts.days ?? FORECAST_DAYS;
  const retention = opts.retention ?? RETENTION_DEFAULT;
  const seconds = (opts.secondsPerReview ?? FORECAST_DEFAULT_REVIEW_SECONDS) + FORECAST_FEEDBACK_SECONDS;
  const today = schedulingDay(now);
  const end = dayStartOf(addDays(today, days));
  const counts = new Map<string, number>();
  const run = (start: Card, from: number, skipToday: boolean, first: typeof GOOD | typeof EASY = GOOD) => {
    let grade = first;
    let card = start;
    let at = Math.max(card.due.getTime(), from);
    // A safety bound: learning steps can repeat within a day, but never more than a few hundred times in 7 days.
    for (let guard = 0; at < end && guard < 500; guard++) {
      const day = schedulingDay(at);
      if (!(skipToday && day === today)) counts.set(day, (counts.get(day) ?? 0) + 1);
      card = gradeCard(card, at, grade, retention, false);
      grade = GOOD;
      at = Math.max(card.due.getTime(), at + 1);
    }
  };
  for (const c of cards) run(c, now, false, opts.placed?.has(c) ? EASY : GOOD);
  for (let i = 0; i < extraNew; i++) run(newCard(now), now, true);
  return Array.from({ length: days }, (_, i) => {
    const day = addDays(today, i);
    const reviews = counts.get(day) ?? 0;
    return { day, reviews, minutes: (reviews * seconds) / 60 };
  });
}
