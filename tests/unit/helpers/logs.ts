/** Synthetic event logs for scheduler and projection tests. Deterministic from a seed. */
import { schedulingDay } from '../../../src/core/day';
import { seededRng } from '../../../src/core/rng';
import type { AppEvent, EventInput, Rating } from '../../../src/store/events';

const counters = new Map<string, number>();

/** Stamp an event input the way the writer does, with a given time and device. */
export function stamp(input: EventInput, ts: number, dev = 'dev-a', id?: string): AppEvent {
  const seq = (counters.get(dev) ?? 0) + 1;
  counters.set(dev, seq);
  return { ...input, id: id ?? `${dev}-${seq}`, ts, day: schedulingDay(ts), dev, seq, app: 'test', schema: 1 } as AppEvent;
}

export function review(cards: string[], rating: Rating, extra: Partial<Extract<EventInput, { type: 'review' }>> = {}): EventInput {
  return {
    type: 'review', item: 'it.test', unit: 'L0-U01', targets: cards.map((c) => c.split(':')[0] as string), cards, rating,
    ms: 5000, format: 'recall', skill: 'reading', attempts: 1, hinted: false, check: 'exact', rate: 1, captions: false,
    context: 'review', ...extra,
  };
}

const DAY = 86_400_000;

/**
 * A log over `days` days on two devices: reviews of `cardCount` cards with mixed ratings, some overrides,
 * retention changes, error entries and deletions.
 */
export function syntheticLog(seed: string, days = 60, cardCount = 12, start = Date.UTC(2026, 0, 5, 14)): AppEvent[] {
  const rng = seededRng(seed);
  const cards = Array.from({ length: cardCount }, (_, i) => `lx.w${i}:${i % 2 ? 'text_meaning' : 'audio_meaning'}`);
  const out: AppEvent[] = [];
  const errors: string[] = [];
  for (let d = 0; d < days; d++) {
    const dev = rng() < 0.3 ? 'dev-b' : 'dev-a';
    let ts = start + d * DAY + Math.floor(rng() * 6 * 3_600_000);
    if (rng() < 0.05) out.push(stamp({ type: 'settings', retention: 0.8 + Math.floor(rng() * 4) * 0.05 }, ts++, dev));
    const n = 1 + Math.floor(rng() * 8);
    for (let i = 0; i < n; i++) {
      const picked = cards.filter(() => rng() < 0.25);
      if (!picked.length) continue;
      const rating = (1 + Math.floor(rng() * 4)) as Rating;
      const r = stamp(review(picked, rating), (ts += 20_000 + Math.floor(rng() * 600_000)), dev);
      out.push(r);
      if (rng() < 0.1) out.push(stamp({ type: 'override', review: r.id, rating: rng() < 0.5 ? 3 : 4, reason: 'my_answer_right' }, (ts += 5_000), dev));
    }
    if (rng() < 0.15) {
      const e = stamp({ type: 'error', category: 'other', wrong: 'x', corrected: 'y', source: 'app', ref: 'dlg.x' }, (ts += 1_000), dev);
      out.push(e);
      errors.push(e.id);
    }
    if (errors.length && rng() < 0.2) {
      const err = errors[Math.floor(rng() * errors.length)] as string;
      out.push(stamp(review([`err.${err}:fix`], 3), (ts += 30_000), dev));
    }
    if (errors.length && rng() < 0.05) out.push(stamp({ type: 'error_delete', error: errors.shift() as string }, (ts += 1_000), dev));
  }
  return out;
}
