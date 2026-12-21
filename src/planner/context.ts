/**
 * Everything `plan()` and `stepQueue()` derive from the log once: scheduler state, history, catalogue, unlocks,
 * unit progress, due cards (with place-out cards), the review cap, settings and the spacer pool.
 */
import { DAILY_MINUTES_DEFAULT, EASY_R, FIRST_SESSIONS_NO_REVIEW, FORECAST_FEEDBACK_SECONDS, RETENTION_DEFAULT } from '../config';
import { schedulingDay } from '../core/day';
import { catalogue, parseCardId } from '../scheduler/cards';
import { medianReviewSeconds } from '../scheduler/forecast';
import { clampRetention, retrievability, type Card } from '../scheduler/fsrs';
import { rebuild, type SchedulerState } from '../scheduler/replay';
import { computeUnlocks, type UnlockState } from '../scheduler/unlocks';
import { sortEvents } from '../store/events';
import { reviewCap } from './budget';
import { familyOfCard, history, pairKey, type History } from './history';
import { placedOutCards } from './placeout';
import { unitProgress, type UnitProgress } from './progress';
import { cardTrial, dueCards, type Catalogue, type DueCard } from './trials';
import type { PlanInput, Trial } from './types';
import type { Unit, UnitId } from '../content/types';

export interface PlanContext {
  input: PlanInput;
  now: number;
  today: string;
  units: readonly Unit[];
  state: SchedulerState;
  h: History;
  cat: Catalogue;
  unlocks: UnlockState;
  progress: Map<UnitId, UnitProgress>;
  placed: Map<string, Card>;
  /** One of the first sessions, which plan no reviews (APP-14); never once a unit was skipped (S46) */
  early: boolean;
  /** Due today, ascending retrievability (APP-08) */
  due: DueCard[];
  /** Every reviewed or placed-out card, with retrievability now */
  cards: Map<string, DueCard>;
  cap: number;
  dailyMinutes: number;
  retention: number;
  secondsPerReview: number;
  /** Seconds per review trial including feedback */
  secondsPerTrial: number;
  seed: string;
}

export function planContext(input: PlanInput): PlanContext {
  const { now, events, units } = input;
  const state = input.state ?? rebuild(events);
  const h = history(events, now);
  const cat = catalogue(units);
  const unlocks = computeUnlocks(events);
  const placed = placedOutCards(units, events, now);
  let dailyMinutes = DAILY_MINUTES_DEFAULT;
  let retention = RETENTION_DEFAULT;
  for (const e of sortEvents(events)) {
    if (e.type !== 'settings') continue;
    if (e.dailyMinutes !== undefined && e.dailyMinutes > 0) dailyMinutes = e.dailyMinutes;
    if (e.retention !== undefined) retention = clampRetention(e.retention);
  }
  const cards = new Map<string, DueCard>();
  for (const [id, card] of [...placed, ...state.cards]) {
    const d: DueCard = { id, card, r: retrievability(card, now) };
    const info = cat.get(id);
    if (info) d.info = info;
    cards.set(id, d);
  }
  const progress = unitProgress(units, h.completedSteps);
  const early = h.sessionsStarted < FIRST_SESSIONS_NO_REVIEW && ![...progress.values()].some((p) => p.placedOut);
  const secondsPerReview = input.secondsPerReview ?? medianReviewSeconds(events);
  return {
    input, now, today: schedulingDay(now), units, state, h, cat, unlocks, progress, placed, early,
    due: dueCards(state.cards, cat, unlocks, now, placed), cards, cap: reviewCap(h.gradedPerDay, h.today), dailyMinutes, retention,
    secondsPerReview, secondsPerTrial: secondsPerReview + FORECAST_FEEDBACK_SECONDS, seed: input.seed ?? h.today,
  };
}

/** Card trials for a list of due cards; grammar cards rotate their items and prefer recall from the second day. */
export function cardTrials(due: readonly DueCard[], ctx: PlanContext, context: NonNullable<Trial['context']>): Trial[] {
  return due.map((d) => {
    const hist = ctx.state.history.get(d.id) ?? [];
    const first = hist[0];
    const t = cardTrial(d, { units: ctx.units, context, earlier: hist.length, secondDay: first !== undefined && schedulingDay(first.ts) < ctx.today });
    const intro = ctx.unlocks.items.get(parseCardId(d.id).item)?.introDay;
    if (intro === ctx.today) t.fresh = true;
    return t;
  });
}

/**
 * VOC-13: of a pair confused twice, only one side may be in a session's queue: the side with the lower
 * retrievability stays, the other waits. One contrast trial per pair is added once both sides were introduced.
 */
export function separateConfusions(due: readonly DueCard[], ctx: PlanContext): { due: DueCard[]; contrasts: Trial[] } {
  let keep = [...due];
  const contrasts: Trial[] = [];
  for (const [a, b] of ctx.h.confusedPairs) {
    const ra = keep.filter((d) => familyOfCard(d.id) === a);
    const rb = keep.filter((d) => familyOfCard(d.id) === b);
    if (ra.length && rb.length) {
      const drop = Math.min(...ra.map((d) => d.r)) <= Math.min(...rb.map((d) => d.r)) ? b : a;
      keep = keep.filter((d) => familyOfCard(d.id) !== drop);
    }
    const key = pairKey(a, b);
    const introduced = ctx.unlocks.items.get(a)?.introDay !== undefined && ctx.unlocks.items.get(b)?.introDay !== undefined;
    if (introduced && !ctx.h.contrastsDone.has(key)) {
      contrasts.push({
        key: `contrast:${key}`, kind: 'contrast', family: `contrast:${key}`, format: 'recognition', graded: true, cards: [],
        targets: [a, b], pair: [a, b], category: `contrast:${key}`, context: 'review',
      });
    }
  }
  return { due: keep, contrasts };
}

/** Spacer pool: reviewed, unlocked cards not due today with retrievability at least 0.9, lowest first (MEM-09). */
export function spacerPool(ctx: PlanContext, exclude: ReadonlySet<string>, max = 30): Trial[] {
  const dueIds = new Set(ctx.due.map((d) => d.id));
  const pool = [...ctx.cards.values()].filter((d) => d.r >= EASY_R && !dueIds.has(d.id) && ctx.unlocks.isUnlocked(d.id)
    && !exclude.has(familyOfCard(d.id)) && parseCardId(d.id).kind === 'lexeme');
  pool.sort((a, b) => a.r - b.r);
  const seen = new Set<string>();
  const out: DueCard[] = [];
  for (const d of pool) {
    const f = familyOfCard(d.id);
    if (seen.has(f)) continue;
    seen.add(f);
    out.push(d);
    if (out.length >= max) break;
  }
  return cardTrials(out, ctx, 'review').map((t) => ({ ...t, key: `spacer:${t.key}` }));
}
