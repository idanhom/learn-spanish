/**
 * Re-encounters (MEM-12) and delayed checks (GAM-16, ASM-30).
 * - Each completed episode, dialogue and grammar explanation comes back at +1, +5 to 7 and +21 to 35 days after its
 *   first study. A re-encounter belongs to the window its day falls in (late ones count for the window they reach),
 *   so a long gap never stacks old windows. Re-encounters are `step` events with context `reencounter` whose
 *   `activity` is the episode, dialogue or grammar id.
 * - Episode check: 2 recall items on the episode's question targets and carriers, 24 hours or more after it.
 * - Unit probe: 10 recall items of a unit 21 to 35 days after its last session. Both are `step` events with context
 *   `probe` and activity `probe.<ref>`, and ordinary graded trials.
 */
import {
  EPISODE_CHECK_HOURS, EPISODE_CHECK_ITEMS, EPISODE_PROBES_PER_SESSION, REENCOUNTER_DAYS, REENCOUNTERS_PER_SESSION, UNIT_PROBES_PER_SESSION, UNIT_PROBE_FROM, UNIT_PROBE_ITEMS, UNIT_PROBE_TO,
} from '../config';
import { daysBetween } from '../core/day';
import { seededRng, shuffle } from '../core/rng';
import type { Activity, Item, Unit, UnitId } from '../content/types';
import { errandOf } from '../dialogue/errand';
import { highestOpenLevel } from '../dialogue/levels';
import { cardId } from '../scheduler/cards';
import type { AppEvent, EventInput, Step } from '../store/events';
import { probeStepId, type UnitProgress } from './progress';
import { cardTrial, isGradedItem, itemFormat, itemTrial, practiceItems, type Catalogue, type DueCard } from './trials';
import type { UnlockState } from '../scheduler/unlocks';
import type { Probe, Reencounter, ReencounterKind, SessionStep, Trial } from './types';

export function stageOf(days: number): number {
  let s = 0;
  REENCOUNTER_DAYS.forEach((d, i) => {
    if (days >= d) s = i + 1;
  });
  return s;
}

interface FirstStudy {
  kind: ReencounterKind;
  ref: string;
  unit: UnitId;
  day: string;
  /** S44: comes back once, in the first window it reaches, and never after that replay */
  once?: true;
}

function refOf(a: Activity, unit: Unit): { kind: ReencounterKind; ref: string; once?: true } | null {
  if (a.kind === 'episode') return { kind: 'episode', ref: unit.episode.id };
  // S44 (decided with the owner, 2026-12-16): an errand conversation comes back once with the same content, as
  // the evidence on task repetition favours (note 18, NEE-05); its family also returns in later units with new facts.
  if (a.kind === 'task' && a.dialogue && errandOf(unit, a.dialogue) !== undefined) return { kind: 'dialogue', ref: a.dialogue, once: true };
  if (a.kind === 'task' && a.dialogue) return { kind: 'dialogue', ref: a.dialogue };
  if (a.kind === 'grammar' && a.grammar) return { kind: 'grammar', ref: a.grammar };
  return null;
}

function firstStudies(units: readonly Unit[], steps: readonly Step[]): FirstStudy[] {
  const acts = new Map<string, { a: Activity; unit: Unit }>();
  for (const u of units) for (const a of u.activities) acts.set(a.id, { a, unit: u });
  const scenes = new Map<string, { unit: Unit; session: number; grammar: string[] }>();
  for (const u of units) {
    for (const sc of u.play?.scenes ?? []) {
      scenes.set(sc.id, { unit: u, session: sc.session, grammar: sc.beats.flatMap((b) => (b.kind === 'grammar' ? [b.grammar] : [])) });
    }
  }
  const out = new Map<string, FirstStudy>();
  const add = (r: { kind: ReencounterKind; ref: string; once?: true }, unit: UnitId, day: string) => {
    const prev = out.get(r.ref);
    if (!prev || day < prev.day) out.set(r.ref, { ...r, unit, day });
  };
  for (const s of steps) {
    if (!s.completed) continue;
    // S67: a finished scene is the first study of the notes it shows and of the conversation of its session. The
    // episode is not part of it: a scene learner never saw the episode, so there is nothing to meet again.
    const sc = s.kind === 'scene' ? scenes.get(s.activity) : undefined;
    if (sc) {
      for (const g of sc.grammar) add({ kind: 'grammar', ref: g }, sc.unit.id, s.day);
      for (const a of sc.unit.activities) {
        const r = a.session === sc.session && a.kind === 'task' ? refOf(a, sc.unit) : null;
        if (r) add(r, sc.unit.id, s.day);
      }
      continue;
    }
    if (s.context !== 'unit') continue;
    const hit = acts.get(s.activity);
    const r = hit && refOf(hit.a, hit.unit);
    if (r && hit) add(r, hit.unit.id, s.day);
  }
  return [...out.values()];
}

export function reencountersDue(units: readonly Unit[], steps: readonly Step[], today: string): Reencounter[] {
  const out: Reencounter[] = [];
  for (const f of firstStudies(units, steps)) {
    const stage = stageOf(daysBetween(f.day, today));
    if (stage === 0) continue;
    const replays = steps.filter((s) => s.completed && s.context === 'reencounter' && s.activity === f.ref);
    const done = f.once ? replays.length > 0 : replays.some((s) => stageOf(daysBetween(f.day, s.day)) === stage);
    if (!done) out.push({ kind: f.kind, ref: f.ref, unit: f.unit, stage });
  }
  return out;
}

/**
 * The `step` events of one re-encounter of everything a unit holds (its episode, task dialogues and grammar notes).
 * For the `?debug=1` hook and tests: written 21 days or more after the unit, they close its last window, so a
 * browser run that starts at a later unit does not open with replays of the units it skipped.
 */
export function reencounterDoneEvents(unit: Unit): EventInput[] {
  const refs = new Map<string, ReencounterKind>();
  for (const a of unit.activities) {
    const r = refOf(a, unit);
    if (r) refs.set(r.ref, r.kind);
  }
  return [...refs].map(([ref, kind]) => ({
    type: 'step', unit: unit.id, activity: ref, kind, strand: kind === 'episode' ? 'input' : kind === 'dialogue' ? 'output' : 'language',
    ms: 0, completed: true, context: 'reencounter',
  }));
}

/**
 * S36: the re-encounters one session holds. At most REENCOUNTERS_PER_SESSION and at most one episode (a full
 * replay is the longest step), the nearest window first (+1 day before +5 before +21), then course order. The rest
 * stay due and come in a later session, so a return after a break never opens with a pile of replays (MOT-08).
 */
export function capReencounters(due: readonly Reencounter[], max: number = REENCOUNTERS_PER_SESSION): Reencounter[] {
  const sorted = due.map((re, i) => ({ re, i })).sort((a, b) => a.re.stage - b.re.stage || a.i - b.i);
  const out: Reencounter[] = [];
  let episode = false;
  for (const { re } of sorted) {
    if (out.length >= max) break;
    if (re.kind === 'episode') {
      if (episode) continue;
      episode = true;
    }
    out.push(re);
  }
  return out;
}

/** A re-encounter as a step: scenes again (no prediction, no questions); the dialogue at its highest open level;
 * the explanation collapsed and two of its items. */
export function reencounterStep(re: Reencounter, units: readonly Unit[], events: readonly AppEvent[]): SessionStep {
  const unit = units.find((u) => u.id === re.unit);
  const step: Extract<SessionStep, { type: 'reencounter' }> = { type: 'reencounter', re, items: [] };
  if (!unit) return step;
  if (re.kind === 'episode') step.episode = unit.episode;
  if (re.kind === 'dialogue') {
    const d = unit.dialogues.find((x) => x.id === re.ref);
    if (d) step.dialogue = d;
    step.level = highestOpenLevel(events, re.ref);
  }
  if (re.kind === 'grammar') {
    const g = unit.grammar.find((x) => x.id === re.ref);
    if (g) step.grammar = g;
    const items = practiceItems(unit).filter((i) => isGradedItem(i) && (i.targets ?? []).includes(re.ref));
    step.items = items.length ? [0, 1].map((k) => items[(re.stage * 2 + k) % items.length] as Item).filter((x, i, a) => a.indexOf(x) === i) : [];
  }
  return step;
}

/**
 * S36: the delayed checks one session holds, in course order: at most one unit check (10 recall items) and two
 * episode checks (2 items each). The rest stay due: a unit check has a 14-day window, so one a session is enough
 * even after a break, when several units reach their window together.
 */
export function capProbes(due: readonly Probe[]): Probe[] {
  const left = { unit: UNIT_PROBES_PER_SESSION, episode: EPISODE_PROBES_PER_SESSION };
  return due.filter((p) => (left[p.kind] -= 1) >= 0);
}

export function probesDue(units: readonly Unit[], steps: readonly Step[], progress: ReadonlyMap<UnitId, UnitProgress>, now: number, today: string): Probe[] {
  const done = new Set(steps.filter((s) => s.completed && s.context === 'probe').map((s) => s.activity));
  const out: Probe[] = [];
  for (const u of units) {
    const ep = steps.find((s) => s.completed && s.context === 'unit' && s.unit === u.id && s.kind === 'episode');
    if (ep && now - ep.ts >= EPISODE_CHECK_HOURS * 3_600_000 && !done.has(probeStepId(u.episode.id))) {
      out.push({ kind: 'episode', ref: u.episode.id, unit: u.id });
    }
    // A skipped unit was never studied: its words come back in the reviews instead (S46).
    const last = progress.get(u.id)?.lastSessionDay;
    if (last !== undefined && !progress.get(u.id)?.placedOut && !done.has(probeStepId(u.id))) {
      const d = daysBetween(last, today);
      if (d >= UNIT_PROBE_FROM && d <= UNIT_PROBE_TO) out.push({ kind: 'unit', ref: u.id, unit: u.id });
    }
  }
  return out;
}

export interface ProbeContext {
  units: readonly Unit[];
  cat: Catalogue;
  unlocks: UnlockState;
  /** Cards by id, with their retrievability now */
  cards: ReadonlyMap<string, DueCard>;
}

/** A recall card trial for a lexeme: the typed form card once unlocked, else typed meaning from text. */
function recallCard(lexeme: string, ctx: ProbeContext, key: string): Trial | null {
  for (const dir of ['en_es_typed', 'text_meaning', 'audio_meaning'] as const) {
    const id = cardId(lexeme, dir);
    const d = ctx.cards.get(id);
    if (d && ctx.unlocks.isUnlocked(id)) return cardTrial(d, { units: ctx.units, context: 'probe', key });
  }
  return null;
}

export function probeTrials(probe: Probe, ctx: ProbeContext): Trial[] {
  const unit = ctx.units.find((u) => u.id === probe.unit);
  if (!unit) return [];
  const key = (i: number) => `probe:${probe.ref}:${i}`;
  const out: Trial[] = [];
  if (probe.kind === 'episode') {
    const targets = [...new Set([...unit.episode.questions.flatMap((q) => q.targets ?? []), ...unit.episode.prediction.carriers])];
    for (const t of targets.filter((x) => !x.startsWith('gr.'))) {
      const tr = recallCard(t, ctx, key(out.length));
      if (tr) out.push(tr);
      if (out.length >= EPISODE_CHECK_ITEMS) break;
    }
    return out;
  }
  const recall = practiceItems(unit).filter((i) => isGradedItem(i) && itemFormat(i) === 'recall');
  for (const item of shuffle(recall, seededRng(probe.ref)).slice(0, UNIT_PROBE_ITEMS)) {
    out.push(itemTrial(item, { unit: unit.id, cat: ctx.cat, unlocks: ctx.unlocks, context: 'probe', key: key(out.length) }));
  }
  for (const lx of unit.lexicon) {
    if (out.length >= UNIT_PROBE_ITEMS) break;
    const tr = recallCard(lx.id, ctx, key(out.length));
    if (tr) out.push(tr);
  }
  return out;
}
