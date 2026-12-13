import { describe, expect, test } from 'vitest';
import { seededRng, shuffle } from '../../src/core/rng';
import { gradeCard, newCard, retrievability, scheduler, State } from '../../src/scheduler/fsrs';
import { AGAIN, GOOD } from '../../src/scheduler/grades';
import { applyEvent, applyEvents, emptyState, rebuild, type SchedulerState } from '../../src/scheduler/replay';
import { sortEvents, type AppEvent } from '../../src/store/events';
import { review, stamp, syntheticLog } from './helpers/logs';

const snapshot = (s: SchedulerState) => ({
  retention: s.retention,
  cards: Object.fromEntries([...s.cards].sort(([a], [b]) => (a < b ? -1 : 1))),
  count: s.count,
});

function incremental(events: readonly AppEvent[]): SchedulerState {
  const s = emptyState();
  for (const e of sortEvents(events)) expect(applyEvent(s, e)).toBe('ok');
  return s;
}

describe('replay equality (ARC-06)', () => {
  test.each(['alpha', 'beta', 'gamma', 'delta'])('incremental fold equals full rebuild, log %s', (seed) => {
    const log = syntheticLog(seed, 90, 15);
    expect(log.filter((e) => e.type === 'review').length).toBeGreaterThan(100);
    expect(log.some((e) => e.type === 'override')).toBe(true);
    expect(snapshot(incremental(log))).toEqual(snapshot(rebuild(log)));
  });

  test('rebuild ignores input order (merge replay of a union)', () => {
    const log = syntheticLog('merge', 60, 10);
    const a = log.filter((e) => e.dev === 'dev-a');
    const b = log.filter((e) => e.dev === 'dev-b');
    expect(a.length && b.length).toBeTruthy();
    const union = [...new Map([...b, ...a, ...a].map((e) => [e.id, e])).values()];
    expect(snapshot(rebuild(shuffle(union, seededRng('x'))))).toEqual(snapshot(rebuild(log)));
  });

  test('every card equals a direct ts-fsrs fold of its own reviews', () => {
    const log = syntheticLog('direct', 40, 6).filter((e) => e.type === 'review' && !e.cards[0]?.startsWith('err.'));
    const s = rebuild(log);
    for (const [id, card] of s.cards) {
      let expected = undefined as ReturnType<typeof newCard> | undefined;
      for (const e of sortEvents(log)) {
        if (e.type !== 'review' || !e.cards.includes(id)) continue;
        expected = gradeCard(expected ?? newCard(e.ts), e.ts, e.rating as 1 | 2 | 3 | 4, 0.9);
      }
      expect(card, id).toEqual(expected);
    }
  });

  test('an event older than the last folded one asks for a rebuild', () => {
    const s = emptyState();
    const late = stamp(review(['lx.a:text_meaning'], GOOD), 2_000_000, 'dev-z');
    const early = stamp(review(['lx.a:text_meaning'], GOOD), 1_000_000, 'dev-z');
    expect(applyEvent(s, late)).toBe('ok');
    expect(applyEvent(s, early)).toBe('rebuild');
    const fixed = applyEvents(s, [early], () => [late, early]);
    expect(snapshot(fixed)).toEqual(snapshot(rebuild([early, late])));
  });
});

describe('overrides, settings and error cards', () => {
  test('an override re-grades its review: My answer is right is Good, Too easy is Easy', () => {
    const r = stamp(review(['lx.b:text_meaning'], AGAIN), 1_790_000_000_000, 'dev-o');
    const o = stamp({ type: 'override', review: r.id, rating: 3, reason: 'my_answer_right' }, r.ts + 1000, 'dev-o');
    const direct = gradeCard(newCard(r.ts), r.ts, GOOD, 0.9);
    expect(rebuild([r, o]).cards.get('lx.b:text_meaning')).toEqual(direct);
    expect(incremental([r, o]).cards.get('lx.b:text_meaning')).toEqual(direct);
  });

  test('retention changes apply to reviews after them only', () => {
    const t = 1_790_000_000_000;
    const r1 = stamp(review(['lx.c:audio_meaning'], GOOD), t, 'dev-r');
    const set = stamp({ type: 'settings', retention: 0.8 }, t + 10 * 86_400_000, 'dev-r');
    const r2 = stamp(review(['lx.c:audio_meaning'], GOOD), t + 20 * 86_400_000, 'dev-r');
    const s = rebuild([r1, set, r2]);
    const c1 = gradeCard(newCard(t), t, GOOD, 0.9);
    expect(s.cards.get('lx.c:audio_meaning')).toEqual(gradeCard(c1, r2.ts, GOOD, 0.8));
    expect(s.retention).toBe(0.8);
    expect(rebuild([stamp({ type: 'settings', retention: 0.99 }, t, 'dev-r')]).retention).toBe(0.95);
  });

  test('an error entry creates a fix card due now; error_delete removes it', () => {
    const t = 1_790_000_000_000;
    const e = stamp({ type: 'error', category: 'other', wrong: 'a', corrected: 'b', source: 'app', ref: 'x' }, t, 'dev-e');
    const s = rebuild([e]);
    const card = s.cards.get(`err.${e.id}:fix`);
    expect(card?.state).toBe(State.New);
    expect(card?.due.getTime()).toBe(t);
    const d = stamp({ type: 'error_delete', error: e.id }, t + 1000, 'dev-e');
    expect(rebuild([e, d]).cards.has(`err.${e.id}:fix`)).toBe(false);
  });
});

describe('after a break (MEM-13)', () => {
  test('nothing resets: the true elapsed time goes to ts-fsrs', () => {
    const t = 1_790_000_000_000;
    const reviews = [0, 2, 9, 30].map((d) => stamp(review(['lx.d:text_meaning'], GOOD), t + d * 86_400_000, 'dev-m'));
    const before = rebuild(reviews).cards.get('lx.d:text_meaning');
    expect(before?.state).toBe(State.Review);
    const late = stamp(review(['lx.d:text_meaning'], GOOD), t + 400 * 86_400_000, 'dev-m');
    const after = rebuild([...reviews, late]).cards.get('lx.d:text_meaning');
    expect(after).toEqual(gradeCard(before as NonNullable<typeof before>, late.ts, GOOD, 0.9));
    expect(after?.state).toBe(State.Review);
    expect(after?.reps).toBe((before?.reps ?? 0) + 1);
    expect(after?.lapses).toBe(before?.lapses);
  });

  test('retrievability is get_retrievability(card, now, false)', () => {
    const t = 1_790_000_000_000;
    const c = gradeCard(gradeCard(newCard(t), t, GOOD, 0.9), t + 600_000, GOOD, 0.9);
    const now = t + 5 * 86_400_000;
    expect(retrievability(c, now)).toBe(scheduler().get_retrievability(c, new Date(now), false));
    expect(retrievability(c, now)).toBeGreaterThan(0);
    expect(retrievability(c, now)).toBeLessThan(1);
  });
});
