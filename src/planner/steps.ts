/**
 * Activity kinds as session steps (mechanics "Activity kinds as session steps", "Fields added after the first
 * build"). A unit session is its activities with `session == n`, in file order; each step opens with its title and
 * why line on first use (MOT-15).
 */
import { SITTING_MINUTES, SITTING_MIN_REST_MINUTES } from '../config';
import { seededRng, shuffle } from '../core/rng';
import type { Activity, Dialogue, Item, Unit } from '../content/types';
import { errandOf } from '../dialogue/errand';
import type { AppEvent, Step } from '../store/events';
import { grammarPassed } from './grammar';
import { introBatches, newLexemes } from './intro';
import type { MissedTurn, SessionStep, StepRun, WhyLine } from './types';

export interface StepContext {
  events: readonly AppEvent[];
  completedSteps: readonly Step[];
  /** Every loaded unit, to tell whether a grammar point was shown before */
  units: readonly Unit[];
  seed: string;
  /** Leave out the activities that already have a completed step in this unit: the rest of a lesson left part-way (S74) */
  rest?: boolean;
}

export function dialogueOf(unit: Unit, id: string | undefined): Dialogue | undefined {
  return id === undefined ? undefined : unit.dialogues.find((d) => d.id === id);
}

export function whyLine(a: Activity, completed: readonly Step[]): WhyLine {
  const w: WhyLine = { whyKey: `why.${a.kind}`, open: !completed.some((s) => s.activity === a.id) };
  if (a.title_en) w.title_en = a.title_en;
  if (a.why_en) w.why_en = a.why_en;
  return w;
}

/** A grammar point is collapsible once its explanation was shown in any completed step (MTH-19, GRM-06). */
function grammarShown(grammar: string | undefined, ctx: StepContext): boolean {
  if (!grammar) return false;
  const ids = new Set(ctx.units.flatMap((u) => u.activities.filter((a) => a.grammar === grammar).map((a) => a.id)));
  return ctx.completedSteps.some((s) => ids.has(s.activity));
}

/** The anchor's first `task` activity is the attempt and a later one the repeat (SLA-18); others are runs. */
function taskRun(a: Activity, unit: Unit): 'attempt' | 'repeat' | 'run' {
  if (a.dialogue !== unit.anchor_task.dialogue) return 'run';
  const anchors = unit.activities.filter((x) => x.kind === 'task' && x.dialogue === a.dialogue);
  return anchors[0]?.id === a.id ? 'attempt' : 'repeat';
}

/** Turns of the anchor attempt that needed repair or a second try: the `focus` step replays them. */
export function missedTurns(unit: Unit, events: readonly AppEvent[]): MissedTurn[] {
  const d = dialogueOf(unit, unit.anchor_task.dialogue);
  if (!d) return [];
  const out: MissedTurn[] = [];
  for (const e of events) {
    if (e.type !== 'turn' || e.dialogue !== d.id) continue;
    if (e.intent !== 'unclear' && e.intent !== 'english' && e.attempt <= 1) continue;
    const node = d.nodes.find((n) => n.id === e.node);
    if (node?.model_es && !out.some((m) => m.node === node.id)) out.push({ dialogue: d.id, node: node.id, model_es: node.model_es });
  }
  return out;
}

/** Round 2 of a fluency step: a new order, never the same as round 1 when there are 2 or more items. */
function newOrder(items: readonly Item[], seed: string): Item[] {
  const out = shuffle(items, seededRng(seed));
  if (out.length > 1 && out.every((x, i) => x === items[i])) out.push(out.shift() as Item);
  return out;
}

export function stepRun(a: Activity, unit: Unit, n: number, ctx: StepContext): StepRun {
  const items = a.items ?? [];
  switch (a.kind) {
    case 'prequestions':
      return { kind: 'prequestions', items };
    case 'episode':
      return { kind: 'episode', episode: unit.episode, items };
    case 'words': {
      const lexemes = newLexemes(unit, n);
      return { kind: 'words', lexemes, batches: introBatches(lexemes), items };
    }
    case 'sound': {
      const first = items[0];
      const r: StepRun = { kind: 'sound', items, captions: false };
      // A minimal-pair round opens with its own note (LIS-08); the step adds one only for other first items.
      if (first?.explain_en && first.type !== 'minimal_pair') r.note = first.explain_en;
      return r;
    }
    case 'grammar': {
      const grammar = unit.grammar.find((g) => g.id === a.grammar);
      const r: StepRun = {
        kind: 'grammar', collapsible: grammarShown(a.grammar, ctx), passed: a.grammar ? grammarPassed(ctx.events, a.grammar) : false, items,
      };
      if (grammar) r.grammar = grammar;
      return r;
    }
    case 'decode':
    case 'dictation':
      return { kind: a.kind, items };
    case 'task': {
      const r: StepRun = { kind: 'task', run: taskRun(a, unit), context: 'task' };
      const d = dialogueOf(unit, a.dialogue);
      if (d) r.dialogue = d;
      const errand = a.dialogue === undefined ? undefined : errandOf(unit, a.dialogue);
      if (errand) r.errand = errand;
      return r;
    }
    case 'fluency':
      return { kind: 'fluency', rounds: [items, newOrder(items, `${ctx.seed}:${a.id}`)] };
    case 'personal': {
      const answered = new Set(ctx.events.flatMap((e) => (e.type === 'kit' ? [e.question] : [])));
      return { kind: 'personal', items, kit: unit.personal_kit.filter((k) => !answered.has(k.id)) };
    }
    case 'deconstruction':
      return { kind: 'deconstruction', sentences: unit.deconstruction ?? [] };
    case 'review': {
      const earlier = unit.activities.filter((x) => x.session < n).flatMap((x) => x.items ?? []);
      return { kind: 'review', minutes: a.minutes, items: earlier };
    }
    case 'pretask': {
      const r: StepRun = { kind: 'pretask', items, captions: true };
      const d = dialogueOf(unit, a.dialogue);
      if (d) r.dialogue = d;
      return r;
    }
    case 'focus':
      return { kind: 'focus', missed: missedTurns(unit, ctx.events), items };
    case 'replay': {
      const ids = new Set(a.scenes ?? []);
      return { kind: 'replay', scenes: unit.episode.scenes.filter((s) => ids.has(s.id)), captions: true };
    }
  }
}

/** The steps of unit session `n`, in file order; with `rest`, only those not done yet. */
export function unitSessionSteps(unit: Unit, n: number, ctx: StepContext): SessionStep[] {
  const done = new Set(ctx.rest ? ctx.completedSteps.filter((s) => s.unit === unit.id && s.context === 'unit').map((s) => s.activity) : []);
  return unit.activities.filter((a) => a.session === n && !done.has(a.id)).map((a) => ({
    type: 'unit', unit: unit.id, n, activity: a, strand: a.strand, run: stepRun(a, unit, n, ctx), why: whyLine(a, ctx.completedSteps),
  }));
}

export interface SittingInput {
  /** Time in the session so far, without the time away */
  elapsedMs: number;
  /** The step that was just finished */
  finished: SessionStep | undefined;
  /** The steps not begun yet, the close included */
  remaining: readonly SessionStep[];
  /** The stop was already offered in this session */
  offered: boolean;
}

/**
 * A clean stop (S74): between two steps of a classic lesson, once the sitting has lasted `SITTING_MINUTES` and more
 * than `SITTING_MIN_REST_MINUTES` authored minutes of the lesson are left. Offered once, never inside a step, and
 * never before a review, a check or a scene. The step just finished and the one that comes next belong to the same
 * lesson: after a long block of reviews the lesson has not begun, and there is no rest of it to promise.
 */
export function sittingBreak({ elapsedMs, finished, remaining, offered }: SittingInput): boolean {
  const next = remaining[0];
  if (offered || next?.type !== 'unit' || finished?.type !== 'unit' || finished.unit !== next.unit || finished.n !== next.n) return false;
  const left = remaining.reduce((sum, s) => sum + (s.type === 'unit' ? s.activity.minutes : 0), 0);
  return elapsedMs >= SITTING_MINUTES * 60_000 && left > SITTING_MIN_REST_MINUTES;
}

/**
 * A clean stop inside a words step (S80): at the end of a batch of new words, once the sitting has lasted
 * `SITTING_MINUTES` and words are still to come. `left`: the new words not yet presented. Offered once in a sitting,
 * as the stop between two steps is.
 */
export function wordsBreak({ elapsedMs, offered, left }: { elapsedMs: number; offered: boolean; left: number }): boolean {
  return !offered && left > 0 && elapsedMs >= SITTING_MINUTES * 60_000;
}

/** The unit's last session number: its close shows the mission (mechanics "Mission and prep pack"). */
export function lastSessionOf(unit: Unit): number {
  return Math.max(...unit.sessions.map((s) => s.n));
}
