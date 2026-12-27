/**
 * The running session: plans it from the log (src/planner), writes `session_start`, one `step` per finished step
 * with the conventions the planner reads (unit steps: activity id, context `unit`; checks and probes:
 * `checkStepId` and `probeStepId`; re-encounters: the episode, dialogue or grammar id), and `session_end`.
 * Leaving mid-step pauses the run: it stays in memory with each step's queue and the trial on screen, Today offers
 * to resume it, and it ends (incomplete) when another session starts. Graded answers already in the log stay.
 */
import { signal } from '@preact/signals';
import { reviewCounts } from '../audio/manifest';
import { LEARNER_NAME_DEFAULT } from '../config';
import { schedulingDay } from '../core/day';
import { learnerName } from '../dialogue';
import {
  addCarriersStep, checkStepId, plan, planContext, probeStepId, recentCarriers, stepQueue, type PlanContext, type Queue,
} from '../planner';
import type { Outcome } from '../planner/queue';
import type { Session, SessionSize, SessionStep, Trial } from '../planner/types';
import type { Unit } from '../content/types';
import { eventsBefore } from '../planner/progress';
import { sittingBreak, unitSessionSteps, wordsBreak } from '../planner/steps';
import type { EventInput, Step, Strand } from '../store/events';
import { append, appendAll, clock, events, projection, store, units } from './state';

const STRAND_OF: Record<string, Strand> = { episode: 'input', dialogue: 'output', grammar: 'language' };

/** The `step` event a finished step writes, or null for steps the planner does not track (echo, review, close). */
export function stepEvent(step: SessionStep, completed: boolean, ms: number): EventInput | null {
  const base = { type: 'step' as const, ms: Math.round(ms), completed };
  switch (step.type) {
    case 'unit':
      return { ...base, unit: step.unit, n: step.n, activity: step.activity.id, kind: step.activity.kind, strand: step.strand, context: 'unit' };
    case 'check':
      // A place-out writes its own events on a pass (placeOutEvents); a failed one changes nothing.
      return step.placeout ? null : { ...base, unit: step.unit, activity: checkStepId(step.unit), kind: 'check', strand: 'output', context: 'check' };
    case 'probe':
      return { ...base, unit: step.probe.unit, activity: probeStepId(step.probe.ref), kind: 'probe', strand: 'language', context: 'probe' };
    case 'reencounter':
      return { ...base, unit: step.re.unit, activity: step.re.ref, kind: step.re.kind, strand: STRAND_OF[step.re.kind] ?? 'language', context: 'reencounter' };
    case 'listening':
      return { ...base, unit: step.unit, activity: step.episode, kind: 'listening', strand: 'input', context: 'review' };
    case 'scene':
      return { ...base, unit: step.unit, activity: step.scene.id, n: step.scene.session, kind: 'scene', strand: 'output', context: 'replay' };
    default:
      return null;
  }
}

export class SessionRun {
  readonly index = signal(0);
  /** Families shown so far, most recent last (MEM-10 across steps) */
  readonly families: string[] = [];
  /** Note kinds shown once per session (the ñ how-to) */
  readonly seen = new Set<string>();
  /** Earlier reviews per item and target (LIS-25 voice rotation) */
  readonly rotation: Map<string, number>;
  /** Set once from the dialogue UI's name question (a `settings` event) */
  learnerName: string;
  /** Carriers of wrong predictions (GAM-11): from the last 24 hours at start, plus this session's guesses */
  readonly carriers: Set<string>;
  answered = 0;
  /** `answered` when the last earned-achievement line showed (VOI-06: at most once per 10 trials) */
  praisedAt: number | null = null;
  /** Set while the learner has left the session; the run resumes from where it was */
  readonly paused = signal(false);
  private stepStart: number;
  private pausedAt = 0;
  private pausedMs = 0;
  private readonly queues = new Map<number, Queue | null>();
  private readonly onScreen = new WeakMap<Queue, { trial: Trial; outcome?: Outcome }>();
  private readonly kept = new Map<string, unknown>();

  constructor(readonly session: Session, readonly ctx: PlanContext, readonly id: string, readonly started: number) {
    this.rotation = reviewCounts(ctx.input.events);
    this.learnerName = learnerName(ctx.input.events) ?? LEARNER_NAME_DEFAULT;
    this.carriers = new Set(recentCarriers(ctx.input.events, started));
    this.stepStart = started;
  }

  /** A wrong guess: its carriers' recognition cards join the end of this session (GAM-11). */
  scheduleCarriers(episode: string, carriers: readonly string[]): void {
    for (const c of carriers) this.carriers.add(c);
    addCarriersStep(this.session.steps, episode, carriers);
  }

  get step(): SessionStep | undefined {
    return this.session.steps[this.index.value];
  }

  get seed(): string {
    return this.id;
  }

  /** The step's trial queue, built once per step and kept for the run, so leaving and resuming continues it. */
  queue(step: SessionStep): Queue | null {
    const i = this.session.steps.indexOf(step);
    if (i >= 0 && this.queues.has(i)) return this.queues.get(i) ?? null;
    const q = stepQueue(step, this.ctx, this.families, this.carriers);
    if (i >= 0) this.queues.set(i, q);
    return q;
  }

  /**
   * The trial that was on screen when the learner left, shown again on resume. One already answered is recorded in
   * its queue instead (its review is in the log), so the resume draws the next trial and nothing is graded twice.
   */
  trialOnScreen(q: Queue): Trial | undefined {
    const held = this.onScreen.get(q);
    if (!held?.outcome) return held?.trial;
    q.record(held.trial.key, held.outcome);
    this.families.push(held.trial.family);
    this.onScreen.delete(q);
    return undefined;
  }

  holdTrial(q: Queue, trial: Trial | null): void {
    if (trial) this.onScreen.set(q, { trial });
    else this.onScreen.delete(q);
  }

  /** The trial on screen was answered (or its answer overridden): the outcome its queue records on resume. */
  settleTrial(q: Queue, outcome: Outcome): void {
    const held = this.onScreen.get(q);
    if (held) held.outcome = outcome;
  }

  /** Per-step state kept for the whole run (a check's phase, its free-response queue), made once. */
  keep<T>(step: SessionStep, name: string, make: () => T): T {
    const key = `${this.session.steps.indexOf(step)}:${name}`;
    if (!this.kept.has(key)) this.kept.set(key, make());
    return this.kept.get(key) as T;
  }

  /** Set by a step that ends the session itself, with no close (the skip-ahead test, S45). */
  done = false;

  /** A clean stop is on offer between two steps of a long classic lesson (S74); "Go on" clears it. */
  readonly rest = signal(false);
  private restOffered = false;
  /** When the stop inside a words step was offered (S80); null for the stop between two steps and when none is on offer. */
  restAt: number | null = null;

  /**
   * S80: between two trials of a words step. True when the queue has just closed a batch of new words, the sitting is
   * long enough and words are still to come: the stop is then on offer, and the step stays open behind it.
   */
  restInStep(q: Queue): boolean {
    if (!q.batchEnd) return false;
    q.batchEnd = false;
    const now = clock.now();
    const left = q.pendingTrials().filter((t) => t.kind === 'present').length;
    if (!wordsBreak({ elapsedMs: now - this.started - this.pausedMs, offered: this.restOffered, left })) return false;
    this.restOffered = true;
    this.restAt = now;
    this.rest.value = true;
    return true;
  }

  /** "Done for today" at a stop inside a step: the step is logged as left open, with the time spent on it. */
  async leaveStep(): Promise<void> {
    const step = this.step;
    if (this.restAt === null || !step) return;
    const e = stepEvent(step, false, this.restAt - this.stepStart);
    this.restAt = null;
    if (e) await this.write(e);
  }

  /** Every step is done and the close is showing, or the session ended itself. */
  get finished(): boolean {
    return this.done || this.rest.value || this.step?.type === 'close';
  }

  pause(): void {
    if (this.paused.value) return;
    this.paused.value = true;
    this.pausedAt = clock.now();
  }

  resume(): void {
    if (!this.paused.value) return;
    const gap = clock.now() - this.pausedAt;
    this.pausedMs += gap;
    this.stepStart += gap;
    // A stop inside a step that is still on offer moves with the gap, so "Go on" takes the time away out once.
    if (this.restAt !== null) this.restAt += gap;
    this.paused.value = false;
  }

  /** Stamp an event of this session. */
  write(input: EventInput) {
    return append({ ...input, session: this.id } as EventInput);
  }

  /** Events of this session that belong together, in one transaction. */
  writeAll(inputs: readonly EventInput[]) {
    return appendAll(inputs.map((input) => ({ ...input, session: this.id }) as EventInput));
  }

  /** A gloss lookup outside a trial writes an `exposure` (source `lookup`), never a grade (APP-07). */
  lookup(ref: string): (items: string[], token: string) => void {
    return (items, token) => void this.write({ type: 'exposure', items, source: 'lookup', ref, token });
  }

  async finishStep(completed: boolean): Promise<void> {
    const step = this.step;
    const now = clock.now();
    const e = step ? stepEvent(step, completed, now - this.stepStart) : null;
    if (e) await this.write(e);
    this.stepStart = now;
    this.index.value += 1;
    const remaining = this.session.steps.slice(this.index.value);
    if (completed && sittingBreak({ elapsedMs: now - this.started - this.pausedMs, finished: step, remaining, offered: this.restOffered })) {
      this.restOffered = true;
      this.rest.value = true;
    }
  }

  /** "Go on" after the offered stop: the time on that screen is no part of the next step. */
  goOn(): void {
    const now = clock.now();
    if (this.restAt === null) this.stepStart = now;
    else {
      // Inside a step the step goes on: only the time on the stop itself is taken out.
      this.pausedMs += now - this.restAt;
      this.stepStart += now - this.restAt;
      this.restAt = null;
    }
    this.rest.value = false;
  }

  async end(completed: boolean): Promise<void> {
    const away = this.paused.value ? clock.now() - this.pausedAt : 0;
    await this.write({ type: 'session_end', completed, ms: Math.round(clock.now() - this.started - this.pausedMs - away), trials: this.answered });
  }
}

export const currentRun = signal<SessionRun | null>(null);

/**
 * End a run that was left (paused) before another starts: its `session_end` says not completed, unless every step
 * was done and only the summary was showing.
 */
export async function endUnfinished(): Promise<void> {
  const run = currentRun.value;
  if (!run) return;
  currentRun.value = null;
  // Left from the stop inside a words step (S80): the open step is logged as "Done for today" would log it.
  await run.leaveStep();
  await run.end(run.finished);
}

/** Plan a session of the given size from the log and start it. Null while content is loading. */
export async function startSession(size?: SessionSize, steps?: SessionStep[], o: { classic?: boolean } = {}): Promise<SessionRun | null> {
  const us = units.value;
  if (!us) return null;
  await endUnfinished();
  const now = clock.now();
  const evs = events.value;
  const input = { now, events: evs, units: us, seed: `${schedulingDay(now)}:${evs.length}`, ...(size ? { size } : {}), ...o };
  const state = projection.value?.state;
  const ctx = planContext(state ? { ...input, state } : input);
  const session = plan(ctx.input, ctx);
  if (steps) {
    session.steps = [...steps, { type: 'close', lastOfUnit: false }];
    session.notes = []; // they are about the planned lesson
  }
  const r = await append({ type: 'session_start', size: session.size, dueCount: session.dueCount });
  const run = new SessionRun(session, ctx, r?.event.id ?? `local-${now}`, now);
  currentRun.value = run;
  return run;
}

/**
 * Preview only (S51): open any lesson, scene or check of a unit as a learner who got there would find it. `step` is
 * a scene or the check; without it, the classic lesson of session `n`.
 */
export async function startPreviewed(unit: Unit, n: number | undefined, step?: SessionStep): Promise<SessionRun | null> {
  const us = units.value;
  if (!us || !store.value) return null;
  await endUnfinished();
  await appendAll(eventsBefore(us, unit, n, events.value));
  if (step) return startSession('standard', [step]);
  if (n === undefined) return null;
  const evs = events.value;
  const completedSteps = evs.filter((e): e is Step => e.type === 'step' && e.completed);
  return startSession('standard', unitSessionSteps(unit, n, { events: evs, completedSteps, units: us, seed: `${unit.id}:${n}` }));
}

/** Open the skip-ahead test (S45), or go on with it: the runner finds an open test in the log. */
export const startSkip = (): Promise<SessionRun | null> => startSession('standard', [{ type: 'skip' }]);
