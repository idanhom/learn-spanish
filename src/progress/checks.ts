/**
 * Unit checks and delayed probes (ASM-30, ASM-13): per unit with a run check, its immediate first-attempt accuracy;
 * beside it, the delayed check of 10 items 21 to 35 days after the unit's last session. Until that check has run,
 * the view says when it opens (the placeholder). Accuracy is first attempts only, overrides included; each is its
 * own measure, never merged into a score (ASM-14).
 */
import { UNIT_PROBE_FROM, UNIT_PROBE_TO } from '../config';
import { addDays } from '../core/day';
import type { Unit } from '../content/types';
import { unitProgress } from '../planner/progress';
import { isCorrect } from '../scheduler/grades';
import type { AppEvent, Rating, Step } from '../store/events';

export interface Accuracy {
  correct: number;
  total: number;
}

export interface UnitCheckView {
  unit: Unit;
  /** Every session complete */
  finished: boolean;
  placedOut: boolean;
  immediate: Accuracy | null;
  delayed: Accuracy | null;
  /** The delayed check's window, from the last session day */
  opensOn?: string;
  closesOn?: string;
}

function tally(events: readonly AppEvent[], unit: string, context: 'check' | 'probe', rating: Map<string, Rating>): Accuracy | null {
  let correct = 0;
  let total = 0;
  for (const e of events) {
    if (e.type !== 'review' || e.context !== context || e.unit !== unit) continue;
    total += 1;
    if (e.attempts === 1 && isCorrect(rating.get(e.id) ?? e.rating)) correct += 1;
  }
  return total ? { correct, total } : null;
}

export function unitChecks(units: readonly Unit[], events: readonly AppEvent[]): UnitCheckView[] {
  const steps = events.filter((e): e is Step => e.type === 'step');
  const progress = unitProgress(units, steps);
  const rating = new Map<string, Rating>();
  for (const e of events) if (e.type === 'override') rating.set(e.review, e.rating);
  const out: UnitCheckView[] = [];
  for (const u of units) {
    const p = progress.get(u.id);
    if (!p || p.firstDay === undefined) continue;
    const v: UnitCheckView = {
      unit: u, finished: p.lastSessionDay !== undefined, placedOut: p.placedOut,
      immediate: tally(events, u.id, 'check', rating), delayed: tally(events, u.id, 'probe', rating),
    };
    if (p.lastSessionDay !== undefined) {
      v.opensOn = addDays(p.lastSessionDay, UNIT_PROBE_FROM);
      v.closesOn = addDays(p.lastSessionDay, UNIT_PROBE_TO);
    }
    out.push(v);
  }
  return out;
}

export const percent = (a: Accuracy): number => Math.round((a.correct / a.total) * 100);
