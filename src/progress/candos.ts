/**
 * Can-do statements as *first success* and *achieved* (S15, MOT-19, ASM-12), the primary progress display (MOT-18).
 * A pass is a run of the can-do's task on unseen content: a `dialogue` event of the can-do's task dialogue or of the
 * unit check's can-do dialogue, completed with every success condition met, marked unseen (ASM-13) and done with
 * keywords or no hints, never with the ready-made lines (mechanics "Can-dos", S38); for a
 * can-do whose task is an item, a first-attempt correct review of it or a free answer the learner rated "said it".
 * One pass day shows as first success; achieved needs passes on 2 separate scheduling days (so at least a day
 * apart) with at least one pass that holds a free spoken response: a spoken dialogue run, or a spoken free
 * response of the unit check on a pass day. Self-ratings (`selfrate`) are shown beside it and never change it;
 * logged missions never verify a can-do (ASM-25).
 */
import type { Cando, Unit } from '../content/types';
import { isCorrect } from '../scheduler/grades';
import { sortEvents, type AppEvent, type Rating } from '../store/events';

export type CandoStatus = 'not_yet' | 'first_success' | 'achieved';

export interface CandoView {
  cando: Cando;
  unit: string;
  status: CandoStatus;
  passDays: string[];
  /** A pass day held a free spoken response */
  spoken: boolean;
  firstDay?: string;
  achievedDay?: string;
  selfRate?: 1 | 2 | 3;
}

interface Pass {
  day: string;
  spoken: boolean;
}

function successIds(unit: Unit, dialogue: string): string[] | undefined {
  return unit.dialogues.find((d) => d.id === dialogue)?.success.map((s) => s.id);
}

function passesFor(c: Cando, unit: Unit, events: readonly AppEvent[], rating: Map<string, Rating>): Pass[] {
  const out: Pass[] = [];
  const freeIds = new Set(unit.check.free_response.map((i) => i.id));
  const spokenFree = new Set(
    events.filter((e) => e.type === 'production' && e.mode === 'spoken' && freeIds.has(e.item) && (e.self === 'yes' || e.self === 'partly')).map((e) => e.day),
  );
  const task = c.task ?? unit.check.cando_task;
  const dialogues = new Set([task, unit.check.cando_task].filter((d) => d.startsWith('dlg.')));
  for (const e of events) {
    // A run where the learner tapped ready-made lines on any turn is recognition, not a pass (cued or free only).
    // A check that stepped down is written as a rerun: its end screen says it counts as practice, so it is no pass.
    if (e.type === 'dialogue' && dialogues.has(e.dialogue) && e.unseen && e.completed && e.lowestLevel !== 'scripted' && e.context !== 'rerun') {
      const ids = successIds(unit, e.dialogue);
      if (ids && ids.every((id) => e.met.includes(id))) out.push({ day: e.day, spoken: e.spoken || spokenFree.has(e.day) });
    }
    if (task.startsWith('it.')) {
      if (e.type === 'review' && e.context !== 'placeout' && e.item === task && e.attempts === 1 && isCorrect(rating.get(e.id) ?? e.rating)) out.push({ day: e.day, spoken: spokenFree.has(e.day) });
      if (e.type === 'production' && e.item === task && e.self === 'yes') out.push({ day: e.day, spoken: e.mode === 'spoken' || spokenFree.has(e.day) });
    }
  }
  return out;
}

export function candoView(c: Cando, unit: Unit, events: readonly AppEvent[]): CandoView {
  const sorted = sortEvents(events);
  const rating = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'override') rating.set(e.review, e.rating);
  const passes = passesFor(c, unit, sorted, rating);
  const byDay = new Map<string, boolean>();
  for (const p of passes) byDay.set(p.day, (byDay.get(p.day) ?? false) || p.spoken);
  const passDays = [...byDay.keys()].sort();
  const v: CandoView = { cando: c, unit: unit.id, status: 'not_yet', passDays, spoken: [...byDay.values()].some(Boolean) };
  if (passDays.length) {
    v.status = 'first_success';
    v.firstDay = passDays[0] as string;
  }
  let spokenSoFar = false;
  for (let i = 0; i < passDays.length; i++) {
    spokenSoFar ||= byDay.get(passDays[i] as string) === true;
    if (i >= 1 && spokenSoFar) {
      v.status = 'achieved';
      v.achievedDay = passDays[i] as string;
      break;
    }
  }
  for (const e of sorted) if (e.type === 'selfrate' && e.cando === c.id) v.selfRate = e.score;
  return v;
}

/** Every can-do of the loaded units, in course order. */
export function candoViews(units: readonly Unit[], events: readonly AppEvent[]): CandoView[] {
  return units.flatMap((u) => u.cando.map((c) => candoView(c, u, events)));
}

export function candoCounts(views: readonly CandoView[]): Record<CandoStatus, number> {
  const out: Record<CandoStatus, number> = { not_yet: 0, first_success: 0, achieved: 0 };
  for (const v of views) out[v.status] += 1;
  return out;
}

/** Can-dos whose status moved up between two logs (the session summary names them, MOT-20). */
export function candoChanges(units: readonly Unit[], before: readonly AppEvent[], after: readonly AppEvent[]): CandoView[] {
  const old = new Map(candoViews(units, before).map((v) => [v.cando.id, v.status]));
  const rank = { not_yet: 0, first_success: 1, achieved: 2 } as const;
  return candoViews(units, after).filter((v) => rank[v.status] > rank[old.get(v.cando.id) ?? 'not_yet']);
}
