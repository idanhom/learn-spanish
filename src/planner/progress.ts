/**
 * Unit progress from `step` events (app-architecture "Planner", mechanics "Activity kinds as session steps"):
 * session n of a unit is complete when every activity with `session == n` has a completed step in context `unit`
 * or `placeout`; replays earn no progress (APP-09). The next unit session is the first unit in course order with an
 * incomplete session; session n opens once n - 1 is complete and `min_day_gap` scheduling days have passed. The
 * unit check opens once every session is complete. A finished playable scene completes its session too (S48); it
 * marks no activity of the classic lesson as done.
 */
import { addDays, daysBetween } from '../core/day';
import type { Unit, UnitId } from '../content/types';
import type { PlayScene } from '../scene/types';
import { isLessonStep, type AppEvent, type EventInput, type Step } from '../store/events';
import { activePlaceouts } from '../store/placeouts';
import type { NextSession } from './types';

export const checkStepId = (unit: UnitId): string => `check.${unit}`;
export const probeStepId = (ref: string): string => `probe.${ref}`;

export interface UnitProgress {
  unit: Unit;
  /** Scheduling day each session was completed */
  completed: Map<number, string>;
  placedOut: boolean;
  /** Day the unit check was run */
  checkDay?: string;
  /** Day of the unit's first completed step */
  firstDay?: string;
  /** Day the last session was completed (ASM-30), once every session is */
  lastSessionDay?: string;
}

const counts = (s: Step): boolean => isLessonStep(s) || s.context === 'placeout';

/** The playable scene that stands for session n, if the unit has one. */
export const sceneOf = (unit: Unit, n: number): PlayScene | undefined => unit.play?.scenes.find((s) => s.session === n);

/**
 * The story of the scenes stops here for now: this unit has none, and the unit before it has. Said once, honestly,
 * where the learner would otherwise wonder where the scenes went.
 */
export function scenesEndAt(units: readonly Unit[], unit: Unit): boolean {
  const before = units[units.findIndex((u) => u.id === unit.id) - 1];
  return !unit.play?.scenes.length && Boolean(before?.play?.scenes.length);
}

/** The scene offered for the next session: none when the classic lesson was asked for or already begun. */
export function lessonScene(next: Pick<NextSession, 'unit' | 'n'>, events: readonly AppEvent[], classic = false): PlayScene | undefined {
  const begun = events.some((e) => e.type === 'step' && e.context === 'unit' && e.unit === next.unit.id && e.n === next.n);
  return classic || begun ? undefined : sceneOf(next.unit, next.n);
}

/** The name a lesson goes by on every screen (S71): its scene's title where a scene stands for it. */
export const lessonTitle = (next: Pick<NextSession, 'unit' | 'n' | 'title_en'>, events: readonly AppEvent[], classic = false): string =>
  lessonScene(next, events, classic)?.title_en ?? next.title_en;

export interface NextLesson {
  title: string;
  /** What the scene asks of the learner */
  goal?: string;
  /** The day it opens, when that is not today */
  opensOn?: string;
}

/** The next lesson as the close names it (S71): a scene by its title and goal, a classic lesson by unit and title. */
export function nextLesson(units: readonly Unit[], events: readonly AppEvent[], today: string): NextLesson | null {
  const ns = nextSession(units, unitProgress(units, events.filter((e): e is Step => e.type === 'step')), today);
  if (!ns) return null;
  const scene = lessonScene(ns, events);
  return {
    title: scene ? scene.title_en : `${ns.unit.title}: ${ns.title_en}`,
    ...(scene ? { goal: scene.goal_en } : {}),
    ...(ns.opensOn ? { opensOn: ns.opensOn } : {}),
  };
}

/** The scenes the learner has finished, in course order: Practice offers them again (S75). */
export function scenesPlayed(units: readonly Unit[], events: readonly AppEvent[]): { unit: Unit; scene: PlayScene }[] {
  const done = new Set(events.flatMap((e) => (e.type === 'step' && e.completed && e.kind === 'scene' ? [e.activity] : [])));
  return units.flatMap((unit) => (unit.play?.scenes ?? []).filter((s) => done.has(s.id)).map((scene) => ({ unit, scene })));
}

/**
 * A lesson was worked on that day: a finished step of a classic lesson, or a scene finished for the first time (a
 * scene played again from Practice is no lesson). Today then says that the day's lesson is done, so what it still
 * offers reads as extra.
 */
export function lessonDoneOn(events: readonly AppEvent[], day: string): boolean {
  const steps = events.filter((e): e is Step => e.type === 'step' && e.completed);
  const earlier = new Set(steps.filter((e) => e.kind === 'scene' && e.day < day).map((e) => e.activity));
  return steps.some((e) => e.day === day && (e.context === 'unit' || (e.kind === 'scene' && !earlier.has(e.activity))));
}

export function sessionNumbers(unit: Unit): number[] {
  return [...new Set(unit.sessions.map((s) => s.n))].sort((a, b) => a - b);
}

export function unitProgress(units: readonly Unit[], steps: readonly Step[]): Map<UnitId, UnitProgress> {
  const done = new Map<string, string>();
  const byUnit = new Map<UnitId, Step[]>();
  for (const s of activePlaceouts(steps)) {
    if (!s.completed || !s.unit) continue;
    byUnit.set(s.unit, [...(byUnit.get(s.unit) ?? []), s]);
    if (counts(s)) {
      const k = `${s.unit}|${s.activity}`;
      const prev = done.get(k);
      if (prev === undefined || s.day < prev) done.set(k, s.day);
    }
  }
  const out = new Map<UnitId, UnitProgress>();
  for (const unit of units) {
    const own = byUnit.get(unit.id) ?? [];
    const p: UnitProgress = { unit, completed: new Map(), placedOut: own.some((s) => s.context === 'placeout') };
    const first = own.filter(counts).map((s) => s.day).sort()[0];
    if (first) p.firstDay = first;
    const check = own.find((s) => s.activity === checkStepId(unit.id) && s.context === 'check');
    if (check) p.checkDay = check.day;
    for (const n of sessionNumbers(unit)) {
      const acts = unit.activities.filter((a) => a.session === n);
      const days = acts.map((a) => done.get(`${unit.id}|${a.id}`));
      const classic = acts.length && days.every((d) => d !== undefined) ? (days as string[]).sort()[days.length - 1] : undefined;
      const scene = sceneOf(unit, n);
      const played = scene && done.get(`${unit.id}|${scene.id}`);
      const day = [classic, played].filter((d) => d !== undefined).sort()[0];
      if (day !== undefined) p.completed.set(n, day);
    }
    const all = sessionNumbers(unit);
    if (all.length && all.every((n) => p.completed.has(n))) {
      p.lastSessionDay = [...p.completed.values()].sort()[p.completed.size - 1] as string;
    }
    out.set(unit.id, p);
  }
  return out;
}

/**
 * The `step` events that mark a unit done: every activity of the chosen sessions (default all) and, unless `check`
 * is false, the unit check. For the `?debug=1` hook and tests, so a browser run can start at any unit: with the
 * check left open, every standard session would hold that check instead of the next lesson.
 */
export function unitDoneEvents(unit: Unit, o: { sessions?: readonly number[]; check?: boolean } = {}): EventInput[] {
  const ns = o.sessions ?? sessionNumbers(unit);
  const out: EventInput[] = unit.activities.filter((a) => ns.includes(a.session)).map((a) => ({
    type: 'step', unit: unit.id, n: a.session, activity: a.id, kind: a.kind, strand: a.strand, ms: a.minutes * 60_000, completed: true, context: 'unit',
  }));
  if (o.check !== false) {
    out.push({ type: 'step', unit: unit.id, activity: checkStepId(unit.id), kind: 'check', strand: 'output', ms: 0, completed: true, context: 'check' });
  }
  return out;
}

/**
 * The events a preview (S51) writes so a lesson opens as it would for a learner who got there: every earlier unit
 * with its check, and the unit's sessions before `n` (all of them when `n` is undefined, for the unit check).
 * Sessions and checks the log already holds are left alone.
 */
export function eventsBefore(units: readonly Unit[], unit: Unit, n: number | undefined, events: readonly AppEvent[]): EventInput[] {
  const progress = unitProgress(units, events.filter((e): e is Step => e.type === 'step'));
  const missing = (u: Unit, check: boolean, before = Infinity) => {
    const p = progress.get(u.id);
    return unitDoneEvents(u, { sessions: sessionNumbers(u).filter((x) => x < before && !p?.completed.has(x)), check: check && p?.checkDay === undefined });
  };
  return [...units.slice(0, units.findIndex((u) => u.id === unit.id)).flatMap((u) => missing(u, true)), ...missing(unit, false, n)];
}

/** The next unit session in course order, and whether `min_day_gap` lets it open today. */
export function nextSession(units: readonly Unit[], progress: ReadonlyMap<UnitId, UnitProgress>, today: string): NextSession | null {
  for (const unit of units) {
    const p = progress.get(unit.id);
    const ns = sessionNumbers(unit);
    const n = ns.find((x) => !p?.completed.has(x));
    if (n === undefined) continue;
    const s = unit.sessions.find((x) => x.n === n);
    const out: NextSession = { unit, n, title_en: s?.title_en ?? '', open: true };
    const i = ns.indexOf(n);
    if (i > 0) {
      const prevDay = p?.completed.get(ns[i - 1] as number);
      const gap = s?.min_day_gap ?? 0;
      if (prevDay === undefined) return { ...out, open: false };
      if (daysBetween(prevDay, today) < gap) return { ...out, open: false, opensOn: addDays(prevDay, gap) };
    }
    return out;
  }
  return null;
}

/** Units whose sessions are all complete and whose check has not run, in course order. */
export function checksOpen(units: readonly Unit[], progress: ReadonlyMap<UnitId, UnitProgress>): Unit[] {
  return units.filter((u) => {
    const p = progress.get(u.id);
    return p?.lastSessionDay !== undefined && p.checkDay === undefined && !p.placedOut;
  });
}

/** No unit check has run yet (any `step` with context `check`): the check opens with the VOI-09 line. */
export function isFirstCheck(events: readonly { type: string; context?: string }[]): boolean {
  return !events.some((e) => e.type === 'step' && e.context === 'check');
}
