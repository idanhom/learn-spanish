/**
 * The in-session queue (app-architecture "Queue constraints"). Pure: the trial loop calls `next()`, shows the trial,
 * then `record(key, outcome)`.
 * - MEM-10: at least 4 other trials between two presentations of one family (an item, or sibling cards of a lexeme).
 * - MEM-09: a failed graded trial returns after 4 to 10 trials; spacers (r >= 0.9) fill in when nothing else can.
 * - MEM-11: a family stops after 3 correct recalls in the session.
 * - MEM-16: in practice sets, at most 3 trials in a row share a category.
 * - MEM-23: in the low band introductions pause and meaning cards turn into recognition trials (keeping MEM-07's
 *   70% recall share); in the high band hints are dropped. MOT-22: after the last 10 graded trials fall below 60%,
 *   the next 2 trials are easy (r >= 0.9) or hinted, before any new item.
 * - S54: with `round`, a due trial of the round on screen goes first, unless another trial has reached its deadline.
 * Selection: eligible trials by earliest target (EDF), then fillers, then spacers, then relaxations (category,
 * then the gap), each recorded on the trial so tests can see when a constraint could not be kept.
 */
import {
  CATEGORY_RUN_MAX, EASY_R, MAX_REQUEUES, QUEUE_MIN_GAP, RECALL_SHARE_MIN, REQUEUE_MAX, REQUEUE_MIN, SESSION_MAX_CORRECT,
  STRUGGLE_EASY_TRIALS,
} from '../config';
import { accuracyBand, struggling, type Band } from './budget';
import type { Trial } from './types';

export interface Outcome {
  correct: boolean;
  /** Correct on the first attempt (defaults to `correct`) */
  firstAttempt?: boolean;
}

export interface AddOptions {
  /** Trials to wait after the current position (a re-prompt gap, MTH-02) */
  gap?: number;
  /** Used only when nothing else is eligible (next intro batch, activity items during the intro) */
  filler?: boolean;
  /** Trials after the target by which it should have run: it then goes before trials without one */
  window?: number;
  /** Trials before the target it may run when nothing else is due (an "about" gap, MTH-02) */
  early?: number;
}

export interface QueueOptions {
  spacers?: readonly Trial[];
  /** First-attempt results before this queue, oldest first */
  firstAttempts?: readonly boolean[];
  /** Apply the MEM-16 run limit (practice sets, not the blocked first grammar step) */
  mixCategories?: boolean;
  /** Families of the session's earlier trials, most recent last (MEM-10 across steps) */
  before?: readonly string[];
  /** Called after each record, to add follow-up trials (the introduction sequence) */
  onRecord?: (q: Queue, t: Trial, o: Outcome) => void;
  /** Ask each trial once: a miss is not asked again (the skip-ahead test, S45) */
  once?: boolean;
  /** Extra eligibility test (an item waits until the new words it uses were presented) */
  eligible?: (t: Trial) => boolean;
  /** The kind of task a trial is, to the learner: due trials of the round just shown go first (S54) */
  round?: (t: Trial) => string;
}

interface Pending {
  trial: Trial;
  seq: number;
  target: number;
  /** Earliest position it counts as due */
  earliest: number;
  deadline?: number;
  filler: boolean;
}

export interface Shown {
  trial: Trial;
  pos: number;
  correct?: boolean;
}

export class Queue {
  private pending: Pending[] = [];
  private seq = 0;
  private pos = 0;
  readonly shown: Shown[] = [];
  private readonly lastPos = new Map<string, number>();
  private readonly recalls = new Map<string, number>();
  private readonly formats = new Map<string, { recall: number; total: number }>();
  private readonly attempts: boolean[];
  private readonly spacers: Trial[];
  private easyLeft = 0;
  endedOnFailure = false;
  /** A words step sets this when a batch of new words has passed its recognition and the next opens (S80); the reader clears it. */
  batchEnd = false;

  constructor(trials: readonly Trial[], private readonly opts: QueueOptions = {}) {
    this.attempts = [...(opts.firstAttempts ?? [])];
    this.spacers = [...(opts.spacers ?? [])].filter((s) => (s.r ?? 0) >= EASY_R);
    (opts.before ?? []).forEach((f, i, a) => this.lastPos.set(f, i - a.length));
    trials.forEach((t) => this.add(t));
  }

  get position(): number {
    return this.pos;
  }

  band(): Band {
    return accuracyBand(this.attempts);
  }

  /** Queue a trial at the current position plus `gap` (in file order when added up front). */
  add(trial: Trial, o: AddOptions = {}): void {
    // After a trial at position p, `pos` is p + 1, so a gap of g puts g other trials in between.
    const target = this.pos + (o.gap ?? 0) + this.seq / 1e6;
    const p: Pending = { trial, seq: this.seq++, target, earliest: target - (o.early ?? 0), filler: o.filler === true };
    if (o.window !== undefined) p.deadline = target + o.window;
    this.pending.push(p);
  }

  /** Turn fillers that pass `pred` into ordinary trials, due now. */
  promote(pred: (t: Trial) => boolean): void {
    for (const p of this.pending) if (p.filler && pred(p.trial)) {
      p.filler = false;
      p.target = Math.max(p.target, this.pos);
      p.earliest = Math.min(p.earliest, p.target);
    }
  }

  pendingTrials(): Trial[] {
    return this.pending.map((p) => p.trial);
  }

  /** Introductions held by the low band (MEM-23); the caller leaves them for a later session. */
  held(): Trial[] {
    return this.band() === 'low' ? this.pending.filter((p) => p.trial.kind === 'present').map((p) => p.trial) : [];
  }

  correctRecalls(family: string): number {
    return this.recalls.get(family) ?? 0;
  }

  get done(): boolean {
    const held = this.band() === 'low';
    const ok = this.opts.eligible ?? (() => true);
    return !this.pending.some((p) => !(held && p.trial.kind === 'present') && ok(p.trial));
  }

  private gapOk(family: string): boolean {
    const last = this.lastPos.get(family);
    return last === undefined || this.pos - last > QUEUE_MIN_GAP;
  }

  private categoryOk(t: Trial): boolean {
    if (!this.opts.mixCategories || !t.category) return true;
    const tail = this.shown.slice(-CATEGORY_RUN_MAX);
    return tail.length < CATEGORY_RUN_MAX || tail.some((s) => s.trial.category !== t.category);
  }

  /**
   * Among candidates: easy ones first when MOT-22 asks; then due trials with a deadline (re-queues and re-prompts)
   * by deadline; then due trials whose family has the most pending trials (so siblings spread out and the tail
   * does not jam), then by target; with `dueOnly` false, trials not yet due follow, by target. A study screen
   * avoids following another when a retrieval is available (MEM-14).
   */
  private pick(list: Pending[], easy: boolean, dueOnly = false): Pending | undefined {
    if (!list.length) return undefined;
    if (easy) {
      const e = this.pick(list.filter((p) => (p.trial.r ?? 0) >= EASY_R && p.trial.kind !== 'present'), false, dueOnly);
      if (e) return e;
    }
    const due = list.filter((p) => p.earliest <= this.pos);
    const inRound = this.sameRound(due);
    if (inRound) return inRound;
    const urgent = due.filter((p) => p.deadline !== undefined).sort((a, b) => (a.deadline as number) - (b.deadline as number));
    if (urgent[0]) return urgent[0];
    if (!due.length && dueOnly) return undefined;
    const left = new Map<string, number>();
    for (const p of this.pending) left.set(p.trial.family, (left.get(p.trial.family) ?? 0) + 1);
    const byLeft = (a: Pending, b: Pending) => (left.get(b.trial.family) ?? 0) - (left.get(a.trial.family) ?? 0) || a.target - b.target;
    const sorted = due.length ? [...due].sort(byLeft) : [...list].sort((a, b) => a.target - b.target);
    const first = sorted[0] as Pending;
    if (this.shown[this.shown.length - 1]?.trial.format === 'study' && first.trial.format === 'study') {
      const alt = sorted.find((p) => p.trial.format !== 'study');
      if (alt) return alt;
    }
    return first;
  }

  /** The next due trial of the round on screen, by deadline, then target; none once some trial has reached its deadline. */
  private sameRound(due: readonly Pending[]): Pending | undefined {
    const { round } = this.opts;
    const last = this.shown[this.shown.length - 1]?.trial;
    if (!round || !last) return undefined;
    // A missed trial keeps its hard limit (MEM-09); the "about" gaps of a new word may run one trial over (MTH-02).
    const by = (p: Pending) => (p.trial.retry ? Math.floor(p.deadline ?? Infinity) : (p.deadline ?? Infinity));
    if (due.some((p) => by(p) <= this.pos)) return undefined;
    const at = (p: Pending) => p.deadline ?? Number.MAX_SAFE_INTEGER;
    return due.filter((p) => round(p.trial) === round(last)).sort((a, b) => at(a) - at(b) || a.target - b.target)[0];
  }

  next(): Trial | null {
    const band = this.band();
    const easy = this.easyLeft > 0;
    const ok = this.opts.eligible ?? (() => true);
    const live = this.pending.filter((p) => !(band === 'low' && p.trial.kind === 'present') && ok(p.trial));
    if (!live.length) return null;
    const notNew = (p: Pending) => !(easy && p.trial.kind === 'present');
    const strict = live.filter((p) => !p.filler && notNew(p) && this.gapOk(p.trial.family) && this.categoryOk(p.trial));
    let chosen = this.pick(strict, easy, true);
    const relaxed: NonNullable<Trial['relaxed']> = [];
    if (!chosen) chosen = this.pick(live.filter((p) => p.filler && notNew(p) && this.gapOk(p.trial.family) && this.categoryOk(p.trial)), easy);
    if (!chosen) {
      const i = this.spacers.findIndex((s) => this.gapOk(s.family) && this.categoryOk(s));
      if (i >= 0) {
        const [s] = this.spacers.splice(i, 1);
        chosen = { trial: { ...(s as Trial), spacer: true }, seq: this.seq++, target: this.pos, earliest: this.pos, filler: false };
        this.pending.push(chosen);
      }
    }
    if (!chosen) chosen = this.pick(strict, easy);
    if (!chosen) {
      const pool = live.filter((p) => this.gapOk(p.trial.family));
      chosen = this.pick(pool.filter((p) => !p.filler), false) ?? this.pick(pool, false);
      if (chosen && !this.categoryOk(chosen.trial)) relaxed.push('category');
    }
    if (!chosen) {
      const dist = (p: Pending) => this.pos - (this.lastPos.get(p.trial.family) ?? -Infinity);
      chosen = [...live].sort((a, b) => dist(b) - dist(a) || a.target - b.target)[0] as Pending;
      relaxed.push('gap');
    }
    if (this.shown[this.shown.length - 1]?.trial.format === 'study' && chosen.trial.format === 'study') relaxed.push('study');
    this.pending.splice(this.pending.indexOf(chosen), 1);
    const trial = this.adapt(chosen.trial, band, easy);
    if (relaxed.length) trial.relaxed = relaxed;
    this.shown.push({ trial, pos: this.pos });
    this.lastPos.set(trial.family, this.pos);
    this.pos += 1;
    if (easy && trial.graded) this.easyLeft -= 1;
    return trial;
  }

  /** Band and MOT-22 adjustments on the trial about to be shown. */
  private adapt(t: Trial, band: Band, easy: boolean): Trial {
    const out: Trial = { ...t };
    if (band === 'high') out.hints = false;
    if (easy && (out.r ?? 0) < EASY_R && out.graded) out.hinted = true;
    const f = this.formats.get(out.family) ?? { recall: 0, total: 0 };
    const meaningCard = out.kind === 'card' && (out.direction === 'audio_meaning' || out.direction === 'text_meaning');
    if (band === 'low' && meaningCard && out.format === 'recall' && (out.fresh || f.recall / (f.total + 1) >= RECALL_SHARE_MIN)) {
      out.format = 'recognition';
    }
    if (out.graded) this.formats.set(out.family, { recall: f.recall + (out.format === 'recall' ? 1 : 0), total: f.total + 1 });
    return out;
  }

  record(key: string, o: Outcome): void {
    const s = [...this.shown].reverse().find((x) => x.trial.key === key);
    if (!s) throw new Error(`trial ${key} was not shown`);
    s.correct = o.correct;
    const t = s.trial;
    if (t.graded) {
      this.attempts.push(o.firstAttempt ?? o.correct);
      if (this.easyLeft === 0 && struggling(this.attempts)) this.easyLeft = STRUGGLE_EASY_TRIALS;
      if (!o.correct && !this.opts.once) this.requeue(t);
    }
    if (o.correct && t.format === 'recall') {
      const n = (this.recalls.get(t.family) ?? 0) + 1;
      this.recalls.set(t.family, n);
      if (n >= SESSION_MAX_CORRECT) this.pending = this.pending.filter((p) => p.trial.family !== t.family);
    }
    this.opts.onRecord?.(this, t, o);
  }

  private requeue(t: Trial): void {
    const retry = (t.retry ?? 0) + 1;
    if (retry <= MAX_REQUEUES) {
      const again: Trial = { ...t, key: `${t.key}~${retry}`, retry, hinted: t.hinted === true || retry >= 2 };
      delete again.relaxed;
      delete again.spacer;
      this.add(again, { gap: REQUEUE_MIN, window: REQUEUE_MAX - REQUEUE_MIN });
      return;
    }
    // Retries spent: end on a likely success when a spacer exists (MOT-22, SLA-11), else report it.
    const i = this.spacers.findIndex((sp) => sp.family !== t.family);
    if (i >= 0) {
      const [sp] = this.spacers.splice(i, 1);
      this.add({ ...(sp as Trial), spacer: true });
    } else if (!this.pending.length) {
      this.endedOnFailure = true;
    }
  }
}
