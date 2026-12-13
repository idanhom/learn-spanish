/**
 * Preset moments (MOT-24, decision S27): an everyday scene from `course.json`, mapped by the course author to the
 * can-dos that lead there across the whole course. The path shows each step as done (the can-do is achieved), first
 * success, not yet, or later in the course (its unit is not built yet). A moment never reorders lessons.
 */
import type { Moment, MomentStep, Unit } from '../content/types';
import { candoView, type CandoView } from '../progress/candos';
import type { AppEvent } from '../store/events';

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

/** The moment's steps among the can-dos that moved up in a session, with their new status (for the summary line). */
export function momentStepsChanged(moment: Moment, changed: readonly CandoView[]): { step: MomentStep; status: CandoView['status'] }[] {
  const byId = new Map(changed.map((c) => [c.cando.id, c.status]));
  return moment.steps.flatMap((step) => {
    const status = byId.get(step.cando);
    return status ? [{ step, status }] : [];
  });
}
