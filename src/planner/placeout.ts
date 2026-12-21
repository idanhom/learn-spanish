/**
 * Place-out from the unit check (APP-18 as changed by S15). Before session 1, "Already know this?" runs the unit's
 * check items and free response. At 90% or more first-attempt accuracy on the check items, every session of the
 * unit is marked placed out (`step` events, context `placeout`), and one `exposure` (source `placeout`) marks the
 * lexemes as met. Their recognition cards then come back a few a day (S46), so new lessons go on; they become known
 * only by the S15 rule, never by the pass. A fail changes nothing.
 */
import { PLACEOUT_DAILY, PLACEOUT_PASS } from '../config';
import { addDays, dayStartOf, schedulingDay } from '../core/day';
import type { Unit } from '../content/types';
import { cardId, directionsFor } from '../scheduler/cards';
import { newCard, type Card } from '../scheduler/fsrs';
import { isCorrect } from '../scheduler/grades';
import { sortEvents, type AppEvent, type EventInput, type Rating, type Review } from '../store/events';
import { activePlaceouts } from '../store/placeouts';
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
 * Recognition cards of skipped words not reviewed yet, as one queue over every skipped unit (S46): each word's
 * listening card before any reading card, the unit nearest to where the learner starts first. PLACEOUT_DAILY of them
 * fall due per scheduling day, counted from today and less those first reviewed today, so missed days never pile up
 * and a new lesson always has room. Once a card is reviewed, the scheduler's copy takes over.
 */
export function placedOutCards(units: readonly Unit[], events: readonly AppEvent[], now: number): Map<string, Card> {
  const placed = new Set<string>();
  for (const e of activePlaceouts(events)) if (e.type === 'exposure' && e.source === 'placeout') for (const id of e.items) placed.add(id);
  const out = new Map<string, Card>();
  if (!placed.size) return out;
  const firstDay = new Map<string, string>();
  for (const e of events) {
    if (e.type !== 'review') continue;
    for (const c of e.cards) {
      const prev = firstDay.get(c);
      if (prev === undefined || e.day < prev) firstDay.set(c, e.day);
    }
  }
  const lexemes = [...units].reverse().flatMap((u) => u.lexicon.filter((l) => placed.has(l.id)));
  const queue = [...new Set((['audio_meaning', 'text_meaning'] as const)
    .flatMap((d) => lexemes.filter((l) => directionsFor(l).includes(d)).map((l) => cardId(l.id, d))))];
  const today = schedulingDay(now);
  const used = Math.min(PLACEOUT_DAILY, queue.filter((id) => firstDay.get(id) === today).length);
  queue.filter((id) => !firstDay.has(id)).forEach((id, i) => {
    const offset = Math.floor((used + i) / PLACEOUT_DAILY);
    out.set(id, newCard(offset === 0 ? now : dayStartOf(addDays(today, offset))));
  });
  return out;
}
