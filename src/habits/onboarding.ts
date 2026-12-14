/**
 * First launch and setup (pure part). The welcome (`#/welcome`) asks nothing; setup comes after the first success
 * (S32), offered at a session's end: the time and if-then plan after the first lesson, the moments after the second.
 * Everything is skippable and stays on the device; nothing asks for an account (APP-16).
 * - The name goes into a `settings` event (`learnerName`), from Settings or the dialogue's name question.
 * - Daily minutes and the weekly target keep their defaults (25 minutes, decision S25; 5 days, MOT-16) unless the
 *   learner picks others.
 * - A vision scene (MOT-24): a preset moment (S27) whose can-dos the course author mapped, in the learner's own words
 *   or the moment's, stored in a `plan` event and always shown together with one next concrete action, never alone.
 *   Older scenes with hand-picked can-dos (no `moment`) stay valid.
 * - The if-then plan (MOT-10) uses the plan form and `planEvent` from plans.ts.
 */
import {
  DAILY_MINUTES_DEFAULT, OFFER_NOT_NOW_REST, OFFER_REST_DAYS, VISION_CANDOS_MIN, VISION_SCENES_MAX, WEEKLY_TARGET_DEFAULT,
} from '../config';
import type { AppEvent } from '../store/events';
import { currentPlan } from './plans';

const DAY_MS = 86_400_000;

/** Show the welcome on a first launch: no events in the log and the welcome not finished or skipped before. */
export function needsWelcome(events: readonly AppEvent[], welcomed: boolean | undefined): boolean {
  return events.length === 0 && welcomed !== true;
}

type SettingsInput = { type: 'settings'; learnerName?: string; dailyMinutes?: number; weeklyTarget?: number };

/** The settings a welcome answer writes, or null when it changes nothing (an empty name keeps the default). */
export function welcomeSettings(a: { name?: string; dailyMinutes?: number; weeklyTarget?: number }): SettingsInput | null {
  const e: SettingsInput = { type: 'settings' };
  const name = a.name?.trim();
  if (name) e.learnerName = name;
  if (a.dailyMinutes !== undefined && a.dailyMinutes !== DAILY_MINUTES_DEFAULT) e.dailyMinutes = a.dailyMinutes;
  if (a.weeklyTarget !== undefined && a.weeklyTarget !== WEEKLY_TARGET_DEFAULT) e.weeklyTarget = a.weeklyTarget;
  return Object.keys(e).length > 1 ? e : null;
}

export interface Vision {
  scene: string;
  candos: string[];
  /** A preset moment id from course.json (S27) */
  moment?: string;
}

const copyVision = (v: Vision): Vision => ({ scene: v.scene, candos: [...v.candos], ...(v.moment ? { moment: v.moment } : {}) });

/** MOT-24: a scene in words and at least 2 can-do statements. */
export function validVision(v: Vision): boolean {
  return v.scene.trim().length > 0 && new Set(v.candos).size >= VISION_CANDOS_MIN;
}

/**
 * The learner's vision scenes (at most 3, in pick order) from the latest `plan` event that carries `visions`. An
 * empty list clears them (S31); a plan event without `visions` (the if-then plan) leaves them alone.
 */
export function currentVisions(events: readonly AppEvent[]): Vision[] {
  let out: Vision[] = [];
  for (const e of events) {
    if (e.type === 'plan' && e.visions) out = e.visions.filter(validVision).map(copyVision);
  }
  return out.slice(0, VISION_SCENES_MAX);
}

/** How the learner answered one setup offer, kept in the UI preferences (S32). */
export interface OfferState {
  /** "Not now" taps so far */
  dismissed?: number;
  /** When the last "Not now" was tapped */
  last?: number;
  /** The learner went through it (saved or skipped inside it) */
  done?: boolean;
}
export type SetupKind = 'time' | 'moments';
export type Offers = Partial<Record<SetupKind, OfferState>>;

/** Sessions in which at least one unit step was completed (lessons, not reviews or replays). */
export function unitSessionsDone(events: readonly AppEvent[]): number {
  const ids = new Set<string>();
  for (const e of events) if (e.type === 'step' && e.completed && e.context === 'unit') ids.add(e.session ?? e.id);
  return ids.size;
}

/** The state after one more "Not now". */
export function notNow(o: OfferState | undefined, now: number): OfferState {
  return { ...o, dismissed: (o?.dismissed ?? 0) + 1, last: now };
}

function available(o: OfferState | undefined, now: number): boolean {
  if (o?.done) return false;
  const n = o?.dismissed ?? 0;
  if (n < OFFER_NOT_NOW_REST) return true;
  return n === OFFER_NOT_NOW_REST && now - (o?.last ?? 0) >= OFFER_REST_DAYS * DAY_MS;
}

/**
 * S32: setup comes after the first success. At a session's end: the moments after the second lesson (when the course
 * has preset moments and none are picked), else the time and if-then plan after the first (until a plan exists).
 * One offer at a time; "Not now" twice rests it for 14 days, once more stops it (Plan and Settings keep it reachable).
 */
export function setupOffer(events: readonly AppEvent[], now: number, offers: Offers, hasMoments: boolean): SetupKind | null {
  const n = unitSessionsDone(events);
  if (hasMoments && n >= 2 && !currentVisions(events).length && available(offers.moments, now)) return 'moments';
  if (n >= 1 && !currentPlan(events).ifThen && available(offers.time, now)) return 'time';
  return null;
}

/**
 * The `plan` event that stores the scenes (a personal entry, backed up only on request). An empty pick stores an
 * empty list, which clears the moments; scenes that are all invalid store nothing.
 */
export function visionEvent(scenes: readonly Vision[]): { type: 'plan'; visions: Vision[] } | null {
  const ok = scenes.filter(validVision).slice(0, VISION_SCENES_MAX).map((v) => copyVision({ ...v, scene: v.scene.trim(), candos: [...new Set(v.candos)] }));
  return ok.length || scenes.length === 0 ? { type: 'plan', visions: ok } : null;
}
