/**
 * ts-fsrs wrapper (MEM-02, ARC-14): ts-fsrs 5.4.2 only, with the parameters of MEM-03 and MEM-04 and the
 * default FSRS-6 weights (MEM-05 is later). One FSRS instance per (retention, fuzz) pair.
 */
import { createEmptyCard, fsrs, generatorParameters, State, type Card, type FSRS, type FSRSParameters, type Grade } from 'ts-fsrs';
import {
  ENABLE_FUZZ, ENABLE_SHORT_TERM, LEARNING_STEPS, MAXIMUM_INTERVAL, RELEARNING_STEPS, RETENTION_DEFAULT, RETENTION_MAX,
  RETENTION_MIN,
} from '../config';
import { nextDayStart, schedulingDay } from '../core/day';

export { createEmptyCard, State, type Card, type Grade };

/** Learner retention stays in 0.80 to 0.95 (MEM-03). */
export function clampRetention(r: number | undefined): number {
  if (r === undefined || !Number.isFinite(r)) return RETENTION_DEFAULT;
  return Math.min(RETENTION_MAX, Math.max(RETENTION_MIN, r));
}

/** The parameters of MEM-03 and MEM-04 for a retention. */
export function parameters(retention: number = RETENTION_DEFAULT, fuzz: boolean = ENABLE_FUZZ): FSRSParameters {
  return generatorParameters({
    request_retention: clampRetention(retention),
    maximum_interval: MAXIMUM_INTERVAL,
    enable_fuzz: fuzz,
    enable_short_term: ENABLE_SHORT_TERM,
    learning_steps: [...LEARNING_STEPS],
    relearning_steps: [...RELEARNING_STEPS],
  });
}

const instances = new Map<string, FSRS>();

export function scheduler(retention: number = RETENTION_DEFAULT, fuzz: boolean = ENABLE_FUZZ): FSRS {
  const r = clampRetention(retention);
  const key = `${r}:${fuzz}`;
  let f = instances.get(key);
  if (!f) {
    f = fsrs(parameters(r, fuzz));
    instances.set(key, f);
  }
  return f;
}

/**
 * Grade one card at `ts`. ts-fsrs gets the true elapsed time, so nothing resets after a break (MEM-13); its fuzz
 * is seeded from the review time and card state, so replay is exact (ARC-06).
 * MEM-24: when a card leaves its learning steps for the first time, its first review falls on a later
 * scheduling day; across a DST change a one-day interval can land before the next 04:00, so it moves to 04:00.
 */
export function gradeCard(card: Card, ts: number, rating: Grade, retention: number, fuzz: boolean = ENABLE_FUZZ): Card {
  const before = card.state;
  const next = scheduler(retention, fuzz).next(card, new Date(ts), rating).card;
  const graduating = (before === State.New || before === State.Learning) && next.state === State.Review;
  if (graduating && schedulingDay(next.due.getTime()) <= schedulingDay(ts)) {
    return { ...next, due: new Date(nextDayStart(ts)) };
  }
  return next;
}

/** Probability of recall now, from 0 to 1 (`get_retrievability(card, now, false)`). */
export function retrievability(card: Card, now: number): number {
  return scheduler().get_retrievability(card, new Date(now), false);
}

/** A new card created at `ts` (first review or an error-notebook entry). */
export function newCard(ts: number): Card {
  return createEmptyCard(new Date(ts));
}
