/**
 * Item states shown in the UI (S15, ASM-07, MEM-01, MEM-26, LIS-21): exactly three words.
 * - met: any exposure or review of the item exists;
 * - learning: a card of the item has a review;
 * - known: a correct recall-format review at least 7 days after introduction, and correct recall-format reviews on
 *   at least 3 separate scheduling days. Recognition-format successes never count; a review that grades an audio
 *   card counts only at rate 1.0. "Correct" is Hard or better, overrides included (feedback 99 b).
 * Introduction is the first `intro` or `placeout` exposure, else the first review (as in the unlocks). A place-out
 * pass therefore makes items met, never known (APP-18 with S15). A review counts for the items of its cards and
 * for its targets, so the in-session form recall (logged with targets, no card) counts too.
 */
import { KNOWN_AFTER_DAYS, KNOWN_MIN_DAYS } from '../config';
import { daysBetween } from '../core/day';
import { parseCardId } from '../scheduler/cards';
import { isCorrect } from '../scheduler/grades';
import { activePlaceouts } from '../store/placeouts';
import { sortEvents, type AppEvent, type Rating, type Review } from '../store/events';

export type ItemState = 'met' | 'learning' | 'known';

export interface ItemRecord {
  state: ItemState;
  introDay?: string;
  /** Scheduling days with a correct recall-format review */
  recallDays: string[];
}

function itemsOf(r: Review): string[] {
  const fromCards = r.cards.map(parseCardId).filter((p) => p.kind !== 'error').map((p) => p.item);
  return [...new Set([...fromCards, ...r.targets])];
}

const countsForKnown = (r: Review, rating: Rating): boolean => {
  if (r.context === 'placeout' || r.format !== 'recall' || !isCorrect(rating)) return false;
  const audio = r.cards.some((c) => parseCardId(c).direction === 'audio_meaning');
  return !audio || r.rate === 1;
};

export function itemStates(events: readonly AppEvent[]): Map<string, ItemRecord> {
  const sorted = sortEvents(activePlaceouts(events));
  const rating = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'override') rating.set(e.review, e.rating);
  const out = new Map<string, ItemRecord & { days: Set<string> }>();
  const rec = (id: string) => {
    let r = out.get(id);
    if (!r) {
      r = { state: 'met', recallDays: [], days: new Set() };
      out.set(id, r);
    }
    return r;
  };
  for (const e of sorted) {
    if (e.type === 'exposure') {
      for (const id of e.items) {
        const r = rec(id);
        if (e.source === 'intro' || e.source === 'placeout') r.introDay ??= e.day;
      }
    } else if (e.type === 'review') {
      const graded = new Set(e.cards.map(parseCardId).filter((p) => p.kind !== 'error').map((p) => p.item));
      const ok = countsForKnown(e, rating.get(e.id) ?? e.rating);
      for (const id of itemsOf(e)) {
        const r = rec(id);
        if (graded.has(id)) {
          r.introDay ??= e.day;
          if (r.state === 'met') r.state = 'learning';
        }
        if (ok) r.days.add(e.day);
      }
    }
  }
  const result = new Map<string, ItemRecord>();
  for (const [id, r] of out) {
    const recallDays = [...r.days].sort();
    const late = r.introDay !== undefined && recallDays.some((d) => daysBetween(r.introDay as string, d) >= KNOWN_AFTER_DAYS);
    const state: ItemState = r.state === 'learning' && late && recallDays.length >= KNOWN_MIN_DAYS ? 'known' : r.state;
    const item: ItemRecord = { state, recallDays };
    if (r.introDay !== undefined) item.introDay = r.introDay;
    result.set(id, item);
  }
  return result;
}

/** Counts of each state, for the profile. */
export function stateCounts(states: ReadonlyMap<string, ItemRecord>): Record<ItemState, number> {
  const out: Record<ItemState, number> = { met: 0, learning: 0, known: 0 };
  for (const r of states.values()) out[r.state] += 1;
  return out;
}

/** The counts shown as "Words and phrases": lexicon ids only (`lx.` words, `ch.` chunks), never grammar points. */
export function wordStateCounts(states: ReadonlyMap<string, ItemRecord>): Record<ItemState, number> {
  const out: Record<ItemState, number> = { met: 0, learning: 0, known: 0 };
  for (const [id, r] of states) if (id.startsWith('lx.') || id.startsWith('ch.')) out[r.state] += 1;
  return out;
}
