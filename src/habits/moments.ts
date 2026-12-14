/**
 * Preset moments (MOT-24, decision S27): an everyday scene from `course.json`, mapped by the course author to the
 * can-dos that lead there across the whole course. The path shows each step as done (the can-do is achieved), first
 * success, not yet, or later in the course (its unit is not built yet). A moment never reorders lessons.
 */
import type { Moment, MomentStep, Unit } from '../content/types';
import { candoView, type CandoView } from '../progress/candos';
import type { AppEvent } from '../store/events';
import type { Vision } from './onboarding';

export type StepState = 'done' | 'first_success' | 'not_yet' | 'later';

export interface PathStep {
  step: MomentStep;
  state: StepState;
}

export interface MomentPath {
  steps: PathStep[];
  done: number;
  total: number;
}

export function findMoment(moments: readonly Moment[] | undefined, id: string | undefined): Moment | undefined {
  return id ? moments?.find((m) => m.id === id) : undefined;
}

function stepState(step: MomentStep, units: readonly Unit[], events: readonly AppEvent[]): StepState {
  const unit = units.find((u) => u.id === step.unit);
  const cando = unit?.cando.find((c) => c.id === step.cando);
  if (!unit || !cando) return 'later';
  const status = candoView(cando, unit, events).status;
  return status === 'achieved' ? 'done' : status === 'first_success' ? 'first_success' : 'not_yet';
}

export function momentPath(moment: Moment, units: readonly Unit[], events: readonly AppEvent[]): MomentPath {
  const steps = moment.steps.map((step) => ({ step, state: stepState(step, units, events) }));
  return { steps, done: steps.filter((s) => s.state === 'done').length, total: steps.length };
}

/** How many of the moment's steps the built units already teach ("3 of 5 steps so far"). */
export function builtSteps(moment: Moment, units: readonly Unit[]): number {
  return moment.steps.filter((s) => units.some((u) => u.id === s.unit && u.cando.some((c) => c.id === s.cando))).length;
}

/** A vision as a moment: its scene (the learner's words or the moment's) and the steps that lead there (S31). */
export interface PickedMoment {
  scene: string;
  steps: MomentStep[];
}

const unitOfCando = (id: string): string => id.replace(/^cd\./, '').replace(/\.\d+$/, '');

/**
 * Each vision as a moment. A preset moment brings its steps; an older scene with hand-picked can-dos (or a moment id
 * the course no longer has) becomes a moment built from those can-dos, named by their `you_en` when the unit is built.
 */
export function visionMoments(visions: readonly Vision[], moments: readonly Moment[] | undefined, units: readonly Unit[]): PickedMoment[] {
  return visions.map((v) => {
    const m = findMoment(moments, v.moment);
    if (m) return { scene: v.scene, steps: m.steps };
    const steps = v.candos.map((cando) => {
      const unit = unitOfCando(cando);
      const text = units.find((u) => u.id === unit)?.cando.find((c) => c.id === cando)?.you_en;
      return { unit, cando, text_en: text ?? cando };
    });
    return { scene: v.scene, steps };
  });
}

export interface MergedStep extends PathStep {
  /** How many of the picked moments this step serves */
  shared: number;
}

export interface MergedPath {
  /** Unique steps in course order */
  steps: MergedStep[];
  done: number;
  total: number;
  /** Each picked moment's own count */
  moments: { scene: string; done: number; total: number }[];
}

/** One path for all picked moments: a step shared by several shows once, ordered by unit, then can-do number. */
export function mergedPath(picked: readonly PickedMoment[], units: readonly Unit[], events: readonly AppEvent[], order: readonly string[]): MergedPath {
  const byCando = new Map<string, MergedStep>();
  for (const m of picked) {
    for (const step of m.steps) {
      const seen = byCando.get(step.cando);
      if (seen) seen.shared += 1;
      else byCando.set(step.cando, { step, state: stepState(step, units, events), shared: 1 });
    }
  }
  const pos = (s: MomentStep) => {
    const i = order.indexOf(s.unit);
    return [i < 0 ? Number.MAX_SAFE_INTEGER : i, Number(/\.(\d+)$/.exec(s.cando)?.[1] ?? 0)] as const;
  };
  const steps = [...byCando.values()].sort((a, b) => {
    const [ua, na] = pos(a.step);
    const [ub, nb] = pos(b.step);
    return ua - ub || na - nb;
  });
  const isDone = (cando: string) => byCando.get(cando)?.state === 'done';
  return {
    steps,
    done: steps.filter((s) => s.state === 'done').length,
    total: steps.length,
    moments: picked.map((m) => ({ scene: m.scene, done: m.steps.filter((s) => isDone(s.cando)).length, total: m.steps.length })),
  };
}

/** For each can-do that moved up in a session: how many picked moments it is a step toward (none: left out). */
export function momentTags(picked: readonly PickedMoment[], changed: readonly CandoView[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const c of changed) {
    const n = picked.filter((m) => m.steps.some((s) => s.cando === c.cando.id)).length;
    if (n > 0) out.set(c.cando.id, n);
  }
  return out;
}
