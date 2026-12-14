/**
 * Plans (MOT-10, MOT-11): one if-then plan with all three slots (an existing daily cue, a place, a minimal action),
 * offered at each session close until written, and shown on the home screen until edited; one obstacle plan (the
 * likely obstacle and an if-then response). A review of both is offered after day 14 and after 2 whole weeks in a
 * row below the weekly target; keeping or editing the plan writes a new `plan` event, which ends the offer. Plans
 * are personal entries, backed up only on request.
 */
import { PLAN_REVIEW_AFTER_DAYS, PLAN_REVIEW_WEEKS_BELOW } from '../config';
import { addDays, schedulingDay } from '../core/day';
import { weekStart } from '../planner/welcome';
import type { AppEvent, Plan } from '../store/events';
import { activeDaysMot07, weeksBelowTarget } from './ring';

export interface PlanState {
  ifThen?: { cue: string; place: string; action: string };
  obstacle?: { obstacle: string; response: string };
  /** Scheduling day of the latest plan event */
  lastDay?: string;
}

const filled = (...xs: (string | undefined)[]) => xs.every((x) => (x ?? '').trim().length > 0);

export function currentPlan(events: readonly AppEvent[]): PlanState {
  const out: PlanState = {};
  for (const e of events) {
    if (e.type !== 'plan') continue;
    if (e.ifThen && filled(e.ifThen.cue, e.ifThen.place, e.ifThen.action)) out.ifThen = { ...e.ifThen };
    if (e.obstacle && filled(e.obstacle.obstacle, e.obstacle.response)) out.obstacle = { ...e.obstacle };
    // Only an edit of the if-then or obstacle plan counts as looking at it; saving moments does not (MOT-11).
    if (e.ifThen || e.obstacle) out.lastDay = e.day;
  }
  return out;
}

export type PlanPrompt = 'write' | 'review_day14' | 'review_below' | null;

export function planPrompt(events: readonly AppEvent[], now: number): PlanPrompt {
  const plan = currentPlan(events);
  if (!plan.ifThen) return 'write';
  const today = schedulingDay(now);
  const first = activeDaysMot07(events)[0];
  if (first !== undefined) {
    const day14 = addDays(first, PLAN_REVIEW_AFTER_DAYS);
    if (today >= day14 && (plan.lastDay ?? '') < day14) return 'review_day14';
  }
  const below = weeksBelowTarget(events, now, PLAN_REVIEW_WEEKS_BELOW);
  const started = first !== undefined && first < addDays(weekStart(today), -7 * PLAN_REVIEW_WEEKS_BELOW);
  if (started && below.every(Boolean) && (plan.lastDay ?? '') < weekStart(today)) return 'review_below';
  return null;
}

/** The event a plan form writes; slots are trimmed and an empty part is left out. */
type PlanInput = { type: 'plan'; ifThen?: NonNullable<Plan['ifThen']>; obstacle?: NonNullable<Plan['obstacle']> };

export function planEvent(p: PlanState): PlanInput {
  const e: PlanInput = { type: 'plan' };
  if (p.ifThen && filled(p.ifThen.cue, p.ifThen.place, p.ifThen.action)) {
    e.ifThen = { cue: p.ifThen.cue.trim(), place: p.ifThen.place.trim(), action: p.ifThen.action.trim() };
  }
  if (p.obstacle && filled(p.obstacle.obstacle, p.obstacle.response)) {
    e.obstacle = { obstacle: p.obstacle.obstacle.trim(), response: p.obstacle.response.trim() };
  }
  return e;
}
