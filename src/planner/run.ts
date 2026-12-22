/**
 * Running a planned session: `stepQueue(step)` builds the queue that orders a step's trials, and
 * `sessionChoices()` gives the 2 to 4 choices at session start (MOT-14, MOT-17). Due reviews stay under scheduler
 * control whichever choice is taken.
 */
import { isWelcomeBack } from './welcome';
import { cardTrials, spacerPool, type PlanContext } from './context';
import { wordsQueue } from './intro';
import { plan } from './plan';
import { checksOpen, nextSession, lessonScene } from './progress';
import { Queue, type QueueOptions } from './queue';
import { skipOffered } from './skipahead';
import { itemTrial } from './trials';
import type { Item, UnitId } from '../content/types';
import type { SessionSize, SessionStep, Trial } from './types';

function itemTrials(items: readonly Item[], unit: UnitId, ctx: PlanContext, context: NonNullable<Trial['context']>, prefix = ''): Trial[] {
  return items.map((item, i) => itemTrial(item, { unit, cat: ctx.cat, unlocks: ctx.unlocks, context, key: `${prefix}${item.id}#${i}` }));
}

/**
 * The queue of one step, or null for steps without trials (task, fluency rounds, deconstruction, replay, listening,
 * close; their runners take the step as is). `before` holds the families of the session's earlier trials (MEM-10).
 * `carriers` are a wrong prediction's carriers: each gets one extra retrieval after its introduction (GAM-11).
 */
export function stepQueue(step: SessionStep, ctx: PlanContext, before: readonly string[] = [], carriers?: ReadonlySet<string>): Queue | null {
  const base = (trials: readonly Trial[]): QueueOptions => ({
    firstAttempts: ctx.h.firstAttempts, before, spacers: spacerPool(ctx, new Set(trials.map((t) => t.family))),
  });
  switch (step.type) {
    case 'echo':
    case 'review':
    case 'probe':
      return new Queue(step.trials, { ...base(step.trials), mixCategories: true });
    case 'reencounter': {
      if (!step.items.length) return null;
      const trials = itemTrials(step.items, step.re.unit, ctx, 'review', 're:');
      return new Queue(trials, { ...base(trials), mixCategories: true });
    }
    case 'check': {
      const trials = itemTrials(step.items, step.unit, ctx, step.placeout ? 'placeout' : 'check');
      return new Queue(trials, { firstAttempts: ctx.h.firstAttempts, before });
    }
    case 'unit': {
      const run = step.run;
      if (run.kind === 'words') {
        const opts = base([]);
        return wordsQueue(run.lexemes, run.items, { unit: step.unit, cat: ctx.cat, unlocks: ctx.unlocks, queue: opts, carriers });
      }
      if (run.kind === 'review') {
        const n = Math.max(0, Math.floor((run.minutes * 60) / ctx.secondsPerTrial) - run.items.length);
        const trials = [...cardTrials(ctx.due.slice(0, n), ctx, 'review'), ...itemTrials(run.items, step.unit, ctx, 'review')];
        return new Queue(trials, { ...base(trials), mixCategories: true });
      }
      if (run.kind === 'episode') return new Queue(itemTrials([...run.episode.questions, ...run.items], step.unit, ctx, 'episode'), base([]));
      if ('items' in run) {
        const trials = itemTrials(run.items, step.unit, ctx, 'lesson');
        return trials.length ? new Queue(trials, base(trials)) : null;
      }
      return null;
    }
    default:
      return null;
  }
}

export type ChoiceKind = 'continue' | 'check' | 'welcome' | 'reviews' | 'minimum' | 'skip' | 'conversation' | 'replay';

export interface Choice {
  kind: ChoiceKind;
  size?: SessionSize;
  unit?: UnitId;
  n?: number;
  /** The next subgoal by name (MOT-17) */
  title_en?: string;
  /** The lesson is a playable scene; its classic lesson is offered beside it (S48) */
  scene?: boolean;
  /** Dialogue or episode id */
  ref?: string;
}

/**
 * Up to 4 choices at session start (MOT-14): the main session, reviews only, two minutes, and a fourth by state. A
 * choice whose planned session would hold nothing is left out, and a lesson that opens on a later day is never
 * offered under its name (Today says when it opens). The skip-ahead test (S45) is the last choice until it was
 * finished or declined.
 */
export function sessionChoices(ctx: PlanContext): Choice[] {
  const out: Choice[] = [];
  const next = nextSession(ctx.units, ctx.progress, ctx.today);
  const planned = (size: SessionSize) => plan({ ...ctx.input, size }, ctx).steps.filter((s) => s.type !== 'close');
  const has = (size: SessionSize) => planned(size).length > 0;
  // An open unit check is what the standard session holds, so the choice names it and not the lesson after it.
  const check = checksOpen(ctx.units, ctx.progress)[0];
  if (isWelcomeBack(ctx.h)) out.push({ kind: 'welcome', size: 'welcome' });
  else if (check) out.push({ kind: 'check', size: 'standard', unit: check.id, title_en: check.title });
  else if (next?.open) {
    const scene = lessonScene(next, ctx.input.events);
    out.push({ kind: 'continue', size: 'standard', unit: next.unit.id, n: next.n, title_en: scene?.title_en ?? next.title_en, ...(scene ? { scene: true } : {}) });
  }
  // No lesson open: a plain session only when it holds more than the reviews "Reviews only" already offers.
  else if (planned('standard').some((s) => s.type !== 'review' || !ctx.due.length)) out.push({ kind: 'continue', size: 'standard' });
  if (ctx.due.length) out.push({ kind: 'reviews', size: 'short' });
  if (has('minimum')) out.push({ kind: 'minimum', size: 'minimum' });
  if (skipOffered(ctx.units, ctx.input.events, ctx.now)) return [...out.slice(0, 3), { kind: 'skip' }];
  const steps = [...ctx.h.playedSteps].reverse();
  const task = steps.find((s) => s.kind === 'task');
  const dialogue = task && ctx.units.flatMap((u) => u.activities).find((a) => a.id === task.activity)?.dialogue;
  if (dialogue) out.push({ kind: 'conversation', ref: dialogue });
  else {
    const ep = steps.find((s) => s.kind === 'episode');
    const unit = ep && ctx.units.find((u) => u.id === ep.unit);
    if (unit) out.push({ kind: 'replay', ref: unit.episode.id, unit: unit.id });
  }
  return out.slice(0, 4);
}
