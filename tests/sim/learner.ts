/**
 * A simulated learner for the S17 load simulation: one session a day, run through the real planner and queues.
 * Cards are answered correctly with probability equal to their retrievability; introductions and items use fixed
 * rates. Time: 10 s per review plus 4 s of feedback; unit steps take their authored minutes.
 */
import { schedulingDay } from '../../src/core/day';
import { seededRng } from '../../src/core/rng';
import type { Unit } from '../../src/content/types';
import { checkStepId, plan, planContext, probeStepId, stepQueue, type Session, type SessionStep, type Trial } from '../../src/planner';
import { retrievability } from '../../src/scheduler/fsrs';
import { applyEvent, emptyState, type SchedulerState } from '../../src/scheduler/replay';
import type { AppEvent, EventInput } from '../../src/store/events';

export const SECONDS_PER_TRIAL = 14;
const P = { recognition: 0.95, meaning: 0.85, form: 0.8, item: 0.85, newCard: 0.8, contrast: 0.7 };

export interface DayReport {
  day: string;
  dueAtStart: number;
  reviewTrials: number;
  /** Of those, spacers (MEM-09) and re-queued misses */
  spacers: number;
  retries: number;
  reviewMinutes: number;
  unitMinutes: number;
  otherMinutes: number;
  totalMinutes: number;
  unit?: string;
  n?: number;
  released: boolean | null;
  held?: string;
  oversized: boolean;
  forecastPeakMinutes: number | null;
  steps: string[];
}

export class SimLearner {
  readonly events: AppEvent[] = [];
  readonly state: SchedulerState = emptyState();
  private seq = 0;
  private t = 0;
  private counts = { spacers: 0, retries: 0 };
  private readonly rng: () => number;

  constructor(readonly units: readonly Unit[], seed: string) {
    this.rng = seededRng(seed);
  }

  append(input: EventInput, seconds = 1): AppEvent {
    this.seq += 1;
    this.t += seconds * 1000;
    const e = { ...input, id: `sim-${this.seq}`, ts: this.t, day: schedulingDay(this.t), dev: 'sim', seq: this.seq, app: 'sim', schema: 1 } as AppEvent;
    this.events.push(e);
    applyEvent(this.state, e);
    return e;
  }

  private chance(t: Trial): number {
    switch (t.kind) {
      case 'intro_recognition': return P.recognition;
      case 'intro_meaning_audio':
      case 'intro_meaning_text': return P.meaning;
      case 'intro_form': return P.form;
      case 'contrast': return P.contrast;
      case 'item': return P.item;
      default: {
        const c = t.card ? this.state.cards.get(t.card) : undefined;
        return c ? retrievability(c, this.t) : P.newCard;
      }
    }
  }

  /** Runs a queue to its end, writing reviews and intro exposures; returns the graded trials. */
  private runQueue(step: SessionStep, ctx: ReturnType<typeof planContext>): number {
    const q = stepQueue(step, ctx);
    if (!q) return 0;
    let graded = 0;
    for (let t = q.next(); t; t = q.next()) {
      if (t.kind === 'present') {
        this.append({ type: 'exposure', items: t.targets, source: 'intro', ref: t.key }, 8);
        q.record(t.key, { correct: true });
        continue;
      }
      if (!t.graded) {
        q.record(t.key, { correct: true });
        continue;
      }
      const p = this.chance(t);
      const correct = this.rng() < p;
      const item = t.kind === 'contrast' ? `contrast:${(t.pair ?? []).slice().sort().join('|')}` : t.item?.id ?? t.lexeme?.id ?? t.card ?? t.key;
      this.append({
        type: 'review', item, unit: t.unit ?? '', targets: t.targets, cards: t.cards, rating: correct ? 3 : 1, ms: 10_000,
        format: t.format === 'study' ? 'recognition' : t.format, skill: 'reading', attempts: 1, hinted: t.hinted === true, check: correct ? 'exact' : 'wrong',
        rate: 1, captions: false, r: p, context: t.context ?? 'review',
      }, SECONDS_PER_TRIAL);
      q.record(t.key, { correct });
      graded += 1;
      if (step.type === 'echo' || step.type === 'review' || step.type === 'probe') {
        if (t.spacer) this.counts.spacers += 1;
        if (t.retry) this.counts.retries += 1;
      }
    }
    return graded;
  }

  private stepEvent(step: SessionStep, minutes: number): void {
    const ms = Math.round(minutes * 60_000);
    if (step.type === 'unit') {
      const a = step.activity;
      this.append({ type: 'step', unit: step.unit, n: step.n, activity: a.id, kind: a.kind, strand: a.strand, ms, completed: true, context: 'unit' }, 1);
    } else if (step.type === 'reencounter') {
      this.append({ type: 'step', unit: step.re.unit, activity: step.re.ref, kind: step.re.kind, strand: 'input', ms, completed: true, context: 'reencounter' }, 1);
    } else if (step.type === 'probe') {
      this.append({ type: 'step', unit: step.probe.unit, activity: probeStepId(step.probe.ref), kind: 'probe', strand: 'language', ms, completed: true, context: 'probe' }, 1);
    } else if (step.type === 'check') {
      this.append({ type: 'step', unit: step.unit, activity: checkStepId(step.unit), kind: 'check', strand: 'output', ms, completed: true, context: 'check' }, 1);
    } else if (step.type === 'echo' || step.type === 'review') {
      this.append({ type: 'step', activity: step.type, kind: 'review', strand: 'language', ms, completed: true, context: 'review' }, 1);
    }
  }

  /** One standard session at `now`. */
  day(now: number): DayReport {
    this.t = Math.max(this.t, now);
    // The classic lesson, never its scene (S48): it is the path with the full card load, the one S17 and S25 rest on,
    // and this learner cannot play a scene.
    const ctx = planContext({ now: this.t, events: this.events, units: this.units, state: this.state, secondsPerReview: 10, classic: true });
    const s: Session = plan(ctx.input, ctx);
    this.append({ type: 'session_start', size: s.size, dueCount: s.dueCount });
    this.counts = { spacers: 0, retries: 0 };
    const r: DayReport = {
      day: schedulingDay(this.t), dueAtStart: s.dueCount, reviewTrials: 0, spacers: 0, retries: 0, reviewMinutes: 0, unitMinutes: 0, otherMinutes: 0, totalMinutes: 0,
      released: s.release ? s.release.release : null, oversized: s.release?.oversized === true,
      forecastPeakMinutes: s.release ? Math.max(...s.release.forecast.map((f) => f.minutes)) : null, steps: s.steps.map((x) => x.type),
    };
    if (s.notes.includes('held_budget')) r.held = 'budget';
    if (s.notes.includes('held_accuracy')) r.held = 'accuracy';
    for (const step of s.steps) {
      if (step.type === 'close') continue;
      const before = this.t;
      const graded = this.runQueue(step, ctx);
      const trialMin = (graded * SECONDS_PER_TRIAL) / 60;
      let minutes = trialMin;
      if (step.type === 'unit') {
        // SIM_WORDS_BY_TRIALS=1: a words step lasts as long as its answers take (the engine asks 5 per new word),
        // when that is more than the authored minutes. Default: authored minutes, the basis S25 was decided on.
        minutes = process.env.SIM_WORDS_BY_TRIALS && step.activity.kind === 'words' ? Math.max(step.activity.minutes, trialMin) : step.activity.minutes;
        r.unit = step.unit;
        r.n = step.n;
        r.unitMinutes += minutes;
      } else if (step.type === 'echo' || step.type === 'review' || step.type === 'probe') {
        r.reviewTrials += graded;
        r.reviewMinutes += minutes;
      } else {
        minutes = step.type === 'check' ? 5 + step.items.length / 3 : step.type === 'reencounter' ? (step.re.kind === 'grammar' ? 1 : 3) + trialMin : 2;
        r.otherMinutes += minutes;
      }
      this.t = Math.max(this.t, before + minutes * 60_000);
      this.stepEvent(step, minutes);
    }
    r.totalMinutes = r.reviewMinutes + r.unitMinutes + r.otherMinutes;
    r.spacers = this.counts.spacers;
    r.retries = this.counts.retries;
    this.append({ type: 'session_end', completed: true, ms: Math.round(r.totalMinutes * 60_000), trials: r.reviewTrials });
    return r;
  }
}
