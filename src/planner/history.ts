/**
 * Facts the planner reads from the log: active days, graded reviews per day, first-attempt accuracy, yesterday's
 * Again cards and young error entries (echo, ASM-21), recent reviews (MEM-27), confusions (VOC-13), completed steps.
 * Overrides count as the rating they set.
 */
import { CONFUSION_PAIR_LIMIT } from '../config';
import { addDays, schedulingDay } from '../core/day';
import { isSceneAnswer } from '../scene/log';
import { parseCardId } from '../scheduler/cards';
import { AGAIN, isCorrect } from '../scheduler/grades';
import { activePlaceouts } from '../store/placeouts';
import { sortEvents, type AppEvent, type ErrorEntry, type Rating, type Review, type Step } from '../store/events';

export interface History {
  now: number;
  today: string;
  /** Scheduling days with a graded review or a completed step, ascending */
  activeDays: string[];
  /** The last active day before today */
  lastActiveDay?: string;
  sessionsStarted: number;
  /** A welcome-back session was started today: the day then goes on as usual (the lesson is on offer) */
  welcomedToday?: boolean;
  /** Graded reviews (cards listed) per scheduling day */
  gradedPerDay: Map<string, number>;
  /** First-attempt correctness of graded trials, oldest first (MEM-23, MOT-22) */
  firstAttempts: boolean[];
  /** Cards rated Again on the previous scheduling day (echo) */
  againYesterday: Set<string>;
  /** Error entries younger than 24 hours and not deleted (echo) */
  youngErrors: ErrorEntry[];
  /** Last review time per family (lexeme, grammar, error or item id) */
  lastReviewed: Map<string, number>;
  /** Pairs confused at least twice, each sorted (VOC-13) */
  confusedPairs: [string, string][];
  /** Contrast trials already run, keyed `a|b` */
  contrastsDone: Set<string>;
  completedSteps: Step[];
  /** Completed steps the learner really took: the steps of a skipped unit left out (S45) */
  playedSteps: Step[];
  reviews: Review[];
  /** Effective rating per review id */
  rating: Map<string, Rating>;
}

/** The family a card belongs to: siblings of one lexeme share it (MEM-10). */
export function familyOfCard(card: string): string {
  const p = parseCardId(card);
  return p.kind === 'error' ? `err.${p.item}` : p.item;
}

export const pairKey = (a: string, b: string): string => [a, b].sort().join('|');

export function history(events: readonly AppEvent[], now: number): History {
  const sorted = sortEvents(activePlaceouts(events));
  const today = schedulingDay(now);
  const yesterday = addDays(today, -1);
  const rating = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'review') rating.set(e.id, e.rating);
  for (const e of sorted) if (e.type === 'override' && rating.has(e.review)) rating.set(e.review, e.rating);

  const active = new Set<string>();
  const scenesPlayed = new Set<string>();
  const gradedPerDay = new Map<string, number>();
  const firstAttempts: boolean[] = [];
  const againYesterday = new Set<string>();
  const lastReviewed = new Map<string, number>();
  const confusions = new Map<string, number>();
  const contrastsDone = new Set<string>();
  const errors = new Map<string, ErrorEntry>();
  const completedSteps: Step[] = [];
  const reviews: Review[] = [];
  let sessionsStarted = 0;
  let welcomedToday = false;

  for (const e of sorted) {
    switch (e.type) {
      case 'review': {
        reviews.push(e);
        const r = rating.get(e.id) ?? e.rating;
        if (e.cards.length) {
          active.add(e.day);
          // S79: an answer in a scene grades a card, but it is no review of the pile. It does not count for the cap
          // on reviews, and a first try minutes after a word was met does not hold the next lesson back (MEM-23).
          if (!isSceneAnswer(e.item)) {
            gradedPerDay.set(e.day, (gradedPerDay.get(e.day) ?? 0) + 1);
            firstAttempts.push(e.attempts === 1 && isCorrect(r));
          }
          if (e.day === yesterday && r === AGAIN) for (const c of e.cards) againYesterday.add(c);
          for (const c of e.cards) lastReviewed.set(familyOfCard(c), e.ts);
        }
        lastReviewed.set(e.item, e.ts);
        for (const t of e.targets) lastReviewed.set(t, e.ts);
        if (e.confusedWith) {
          for (const t of e.targets) if (t !== e.confusedWith) {
            const k = pairKey(t, e.confusedWith);
            confusions.set(k, (confusions.get(k) ?? 0) + 1);
          }
        }
        if (e.item.startsWith('contrast:')) contrastsDone.add(e.item.slice('contrast:'.length));
        break;
      }
      case 'step':
        if (e.completed) {
          completedSteps.push(e);
          // A replay of a completed session earns no active-day credit (APP-09). A scene played for the first time is
          // a lesson, though it is logged as a replay (S48).
          if (e.context !== 'replay' || (e.kind === 'scene' && !scenesPlayed.has(e.activity))) active.add(e.day);
          if (e.kind === 'scene') scenesPlayed.add(e.activity);
        }
        break;
      case 'session_start':
        sessionsStarted += 1;
        if (e.size === 'welcome' && e.day === today) welcomedToday = true;
        break;
      case 'error':
        errors.set(e.id, e);
        break;
      case 'error_delete':
        errors.delete(e.error);
        break;
      default:
        break;
    }
  }
  const activeDays = [...active].sort();
  const before = activeDays.filter((d) => d < today);
  const youngErrors = [...errors.values()].filter((e) => now - e.ts < 86_400_000);
  const confusedPairs = [...confusions].filter(([, n]) => n >= CONFUSION_PAIR_LIMIT)
    .map(([k]) => k.split('|') as [string, string]);
  const h: History = {
    now, today, activeDays, sessionsStarted, gradedPerDay, firstAttempts, againYesterday, youngErrors, lastReviewed,
    confusedPairs, contrastsDone, completedSteps, playedSteps: completedSteps.filter((s) => s.context !== 'placeout'), reviews, rating,
  };
  const last = before[before.length - 1];
  if (last !== undefined) h.lastActiveDay = last;
  if (welcomedToday) h.welcomedToday = true;
  return h;
}
