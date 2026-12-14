/**
 * First launch (`#/welcome`, pure part): when to show it, and the events its optional answers write. Everything is
 * skippable and stays on the device; nothing asks for an account (APP-16).
 * - The name goes into a `settings` event (`learnerName`), as the dialogue's name question does.
 * - Daily minutes and the weekly target keep their defaults (25 minutes, decision S25; 5 days, MOT-16) unless the
 *   learner picks others.
 * - A vision scene (MOT-24): a preset moment (S27) whose can-dos the course author mapped, in the learner's own words
 *   or the moment's, stored in a `plan` event and always shown together with one next concrete action, never alone.
 *   Older scenes with hand-picked can-dos (no `moment`) stay valid.
 * - The if-then plan (MOT-10) uses the plan form and `planEvent` from plans.ts.
 */
import { DAILY_MINUTES_DEFAULT, VISION_CANDOS_MIN, VISION_SCENES_MAX, WEEKLY_TARGET_DEFAULT } from '../config';
import type { AppEvent } from '../store/events';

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

/**
 * The `plan` event that stores the scenes (a personal entry, backed up only on request). An empty pick stores an
 * empty list, which clears the moments; scenes that are all invalid store nothing.
 */
export function visionEvent(scenes: readonly Vision[]): { type: 'plan'; visions: Vision[] } | null {
  const ok = scenes.filter(validVision).slice(0, VISION_SCENES_MAX).map((v) => copyVision({ ...v, scene: v.scene.trim(), candos: [...new Set(v.candos)] }));
  return ok.length || scenes.length === 0 ? { type: 'plan', visions: ok } : null;
}
