import 'fake-indexeddb/auto';
import { describe, expect, test } from 'vitest';
import { ManualClock } from '../../src/core/clock';
import { seededRng } from '../../src/core/rng';
import { AGAIN, GOOD } from '../../src/scheduler/grades';
import { rebuild } from '../../src/scheduler/replay';
import { CARDS_PROJECTION_VERSION, CardProjection, readCardCache } from '../../src/store/projections/cards';
import { EventStore } from '../../src/store/writer';
import type { Rating } from '../../src/store/events';
import { review, syntheticLog } from './helpers/logs';

let n = 0;
const open = (clock?: ManualClock) => EventStore.open({ name: `test-proj-${++n}`, ...(clock ? { clock } : {}) });
const sorted = <V>(m: Map<string, V>) => Object.fromEntries([...m].sort(([a], [b]) => (a < b ? -1 : 1)));

describe('card projection cache (ARC-06)', () => {
  test('a log written straight to the database is rebuilt at start and matches ts-fsrs replay exactly', async () => {
    const s = await open();
    const log = syntheticLog('proj-start', 50, 10);
    for (const e of log) await s.db.put('events', e);
    const p = await CardProjection.start(s);
    await p.idle();
    expect(p.rebuiltOnStart).toBe(true);
    const expected = rebuild(log).cards;
    expect(sorted(await readCardCache(s))).toEqual(sorted(expected));
    expect(sorted(p.state.cards)).toEqual(sorted(expected));
    expect(await s.getMeta('projection')).toEqual({ version: CARDS_PROJECTION_VERSION, count: log.length, lastId: log.at(-1)?.id });
    p.stop();
  });

  test('appends update the cache incrementally; the stored cache equals a rebuild from the stored log', async () => {
    const clock = new ManualClock(new Date(2026, 1, 2, 9).getTime());
    const s = await open(clock);
    const p = await CardProjection.start(s);
    const rng = seededRng('appends');
    const cards = ['lx.a:text_meaning', 'lx.a:audio_meaning', 'lx.b:text_meaning', 'gr.ser:practice'];
    const reviews: string[] = [];
    for (let d = 0; d < 40; d++) {
      clock.t += 86_400_000;
      for (let i = 0; i < 4; i++) {
        clock.t += 90_000;
        const pick = cards.filter(() => rng() < 0.5);
        if (!pick.length) continue;
        const r = await s.append(review(pick, (1 + Math.floor(rng() * 4)) as Rating));
        reviews.push(r.event.id);
      }
      if (rng() < 0.2 && reviews.length) {
        await s.append({ type: 'override', review: reviews[reviews.length - 1] as string, rating: 3, reason: 'my_answer_right' });
      }
      if (rng() < 0.1) await s.append({ type: 'settings', retention: 0.85 });
      if (rng() < 0.1) {
        const e = await s.append({ type: 'error', category: 'other', wrong: 'a', corrected: 'b', source: 'app', ref: 'x' });
        await s.append(review([`err.${e.event.id}:fix`], rng() < 0.5 ? AGAIN : GOOD));
      }
    }
    await p.idle();
    const expected = rebuild(await s.all()).cards;
    expect(expected.size).toBeGreaterThanOrEqual(4);
    expect(sorted(await readCardCache(s))).toEqual(sorted(expected));
    expect(sorted(p.state.cards)).toEqual(sorted(expected));
    p.stop();

    const again = await CardProjection.start(s);
    expect(again.rebuiltOnStart).toBe(false);
    again.stop();
  });

  test('a stale marker triggers a full rebuild at start', async () => {
    const clock = new ManualClock(new Date(2026, 3, 1, 9).getTime());
    const s = await open(clock);
    const p = await CardProjection.start(s);
    await s.append(review(['lx.z:text_meaning'], GOOD));
    await p.idle();
    p.stop();
    await s.putMeta('projection', { version: CARDS_PROJECTION_VERSION, count: 0, lastId: null });
    await s.db.put('cards', { id: 'lx.ghost:text_meaning', card: (await readCardCache(s)).get('lx.z:text_meaning') as never });
    const q = await CardProjection.start(s);
    await q.idle();
    expect(q.rebuiltOnStart).toBe(true);
    expect([...(await readCardCache(s)).keys()]).toEqual(['lx.z:text_meaning']);
    q.stop();
  });

  test('rebuildAll picks up older events added by an import', async () => {
    const clock = new ManualClock(new Date(2026, 4, 1, 9).getTime());
    const s = await open(clock);
    const p = await CardProjection.start(s);
    await s.append(review(['lx.k:text_meaning'], GOOD));
    const old = syntheticLog('import', 10, 3, new Date(2026, 0, 5, 14).getTime());
    for (const e of old) await s.db.put('events', e);
    await p.rebuildAll();
    expect(sorted(await readCardCache(s))).toEqual(sorted(rebuild(await s.all()).cards));
    p.stop();
  });
});
