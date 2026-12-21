/**
 * Card unlocks (MEM-25, VOC-07, MTH-08), a pure fold over the log in order.
 * - Recognition cards (`audio_meaning`, `text_meaning`) exist from introduction.
 * - `en_es_typed` and `en_es_spoken` unlock when a recognition card was recalled correctly on a later scheduling
 *   day than introduction and the item has at least 2 correct meaning recalls in total.
 * - `image_es` unlocks after the first correct `en_es_typed` recall.
 * Grammar and error cards are open once they exist. Overrides count as the rating they set.
 */
import { UNLOCK_MEANING_RECALLS } from '../config';
import { sortEvents, type AppEvent, type Rating, type Review } from '../store/events';
import { activePlaceouts } from '../store/placeouts';
import { RECOGNITION_DIRECTIONS, parseCardId } from './cards';
import { isCorrect } from './grades';

export interface ItemProgress {
  /** Scheduling day of introduction (intro or place-out exposure, else the first review) */
  introDay?: string;
  meaningRecalls: number;
  recognitionOnLaterDay: boolean;
  formRecalled: boolean;
}

export class UnlockState {
  readonly items = new Map<string, ItemProgress>();

  progress(item: string): ItemProgress {
    let p = this.items.get(item);
    if (!p) {
      p = { meaningRecalls: 0, recognitionOnLaterDay: false, formRecalled: false };
      this.items.set(item, p);
    }
    return p;
  }

  /** True when the card may be graded now. A card of an item never introduced is locked. */
  isUnlocked(card: string): boolean {
    const { item, direction, kind } = parseCardId(card);
    if (kind !== 'lexeme') return true;
    const p = this.items.get(item);
    if (!p || p.introDay === undefined) return false;
    if ((RECOGNITION_DIRECTIONS as readonly string[]).includes(direction)) return true;
    const production = p.recognitionOnLaterDay && p.meaningRecalls >= UNLOCK_MEANING_RECALLS;
    if (direction === 'en_es_typed' || direction === 'en_es_spoken') return production;
    if (direction === 'image_es') return production && p.formRecalled;
    return false;
  }
}

const isRecognitionCard = (c: string) => (RECOGNITION_DIRECTIONS as readonly string[]).includes(parseCardId(c).direction);

export function computeUnlocks(events: readonly AppEvent[]): UnlockState {
  const sorted = sortEvents(activePlaceouts(events));
  const overrides = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'override') overrides.set(e.review, e.rating);
  const s = new UnlockState();
  for (const e of sorted) {
    if (e.type === 'exposure' && (e.source === 'intro' || e.source === 'placeout')) {
      for (const item of e.items) {
        const p = s.progress(item);
        p.introDay ??= e.day;
      }
    } else if (e.type === 'review') {
      foldReview(s, e, overrides.get(e.id) ?? e.rating);
    }
  }
  return s;
}

function foldReview(s: UnlockState, e: Review, rating: Rating): void {
  const byItem = new Map<string, string[]>();
  for (const c of e.cards) {
    const { item, kind } = parseCardId(c);
    if (kind !== 'lexeme') continue;
    byItem.set(item, [...(byItem.get(item) ?? []), c]);
  }
  for (const [item, cards] of byItem) {
    const p = s.progress(item);
    p.introDay ??= e.day;
    if (!isCorrect(rating)) continue;
    const recognition = cards.some(isRecognitionCard);
    if (recognition && e.format === 'recall') p.meaningRecalls += 1;
    if (recognition && e.day > p.introDay) p.recognitionOnLaterDay = true;
    if (cards.some((c) => parseCardId(c).direction === 'en_es_typed')) p.formRecalled = true;
  }
}
