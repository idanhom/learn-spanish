/**
 * Place-out from the unit check (APP-18 as changed by S15). Before session 1, "Already know this?" runs the unit's
 * check items and free response. At 90% or more first-attempt accuracy on the check items, every session of the
 * unit is marked placed out (`step` events, context `placeout`), and one `exposure` (source `placeout`) marks the
 * lexemes as met. Their recognition cards are then due, spread over the next 7 days; they become known only by
 * the S15 rule, never by the pass. A fail changes nothing.
 */
import { PLACEOUT_PASS, PLACEOUT_SPREAD_DAYS } from '../config';
import { addDays, dayStartOf } from '../core/day';
import type { Unit, UnitId } from '../content/types';
import { RECOGNITION_DIRECTIONS, cardId, directionsFor } from '../scheduler/cards';
import { newCard, type Card } from '../scheduler/fsrs';
import { isCorrect } from '../scheduler/grades';
import { sortEvents, type AppEvent, type EventInput, type Rating, type Review } from '../store/events';
import { isGradedItem } from './trials';
import type { UnitProgress } from './progress';
import type { SessionStep } from './types';

/** Offered only before the unit's first completed step. */
export function placeOutOffered(unit: Unit, progress: UnitProgress | undefined): boolean {
  return progress?.firstDay === undefined && progress?.placedOut !== true && unit.check.items.length > 0;
}

export function placeOutStep(unit: Unit): SessionStep {
  return { type: 'check', unit: unit.id, items: unit.check.items, free: unit.check.free_response, dialogue: unit.check.cando_task, placeout: true };
}

export interface PlaceOutScore {
  /** First-attempt accuracy over the graded check items */
  accuracy: number;
  answered: number;
  total: number;
  pass: boolean;
}

/** Score the place-out reviews (context `placeout`) of the unit's check items; the latest answer per item counts. */
export function placeOutScore(unit: Unit, reviews: readonly Review[], ratings?: ReadonlyMap<string, Rating>): PlaceOutScore {
  const graded = unit.check.items.filter(isGradedItem).map((i) => i.id);
  const last = new Map<string, boolean>();
  for (const r of sortEvents(reviews)) {
    if (r.context !== 'placeout' || !graded.includes(r.item)) continue;
    if (last.has(r.item)) continue; // first attempt only
    last.set(r.item, r.attempts === 1 && isCorrect(ratings?.get(r.id) ?? r.rating));
  }
  const correct = [...last.values()].filter(Boolean).length;
  const accuracy = graded.length ? correct / graded.length : 0;
  return { accuracy, answered: last.size, total: graded.length, pass: last.size === graded.length && accuracy >= PLACEOUT_PASS };
}

/** The events a pass writes: every activity placed out, then the lexemes met. */
export function placeOutEvents(unit: Unit): EventInput[] {
  const steps: EventInput[] = unit.activities.map((a) => ({
    type: 'step', unit: unit.id, n: a.session, activity: a.id, kind: a.kind, strand: a.strand, ms: 0, completed: true, context: 'placeout',
  }));
  return [...steps, { type: 'exposure', items: unit.lexicon.map((l) => l.id), source: 'placeout', ref: unit.id }];
}

/**
 * Recognition cards of placed-out lexemes, due from the place-out day and spread over the next 7 days in lexicon
 * order. The planner merges them with the scheduler's cards; once a card is reviewed, the scheduler's copy wins.
 */
export function placedOutCards(units: readonly Unit[], events: readonly AppEvent[]): Map<string, Card> {
  const byId = new Map<UnitId, Unit>(units.map((u) => [u.id, u]));
  const out = new Map<string, Card>();
  for (const e of sortEvents(events)) {
    if (e.type !== 'exposure' || e.source !== 'placeout') continue;
    const unit = byId.get(e.ref);
    const lexemes = (unit?.lexicon ?? []).filter((l) => e.items.includes(l.id));
    lexemes.forEach((lx, i) => {
      const offset = Math.floor((i * PLACEOUT_SPREAD_DAYS) / Math.max(1, lexemes.length));
      const due = offset === 0 ? e.ts : dayStartOf(addDays(e.day, offset));
      for (const d of directionsFor(lx).filter((x) => RECOGNITION_DIRECTIONS.includes(x))) {
        const id = cardId(lx.id, d);
        if (!out.has(id)) out.set(id, newCard(due));
      }
    });
  }
  return out;
}
