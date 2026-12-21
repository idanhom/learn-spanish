import 'fake-indexeddb/auto';
import { describe, expect, test } from 'vitest';
import { ManualClock } from '../../src/core/clock';
import { schedulingDay } from '../../src/core/day';
import type { EventInput } from '../../src/store/events';
import { isQuotaError } from '../../src/store/db';
import { requestPersistence } from '../../src/store/persist';
import { EventStore } from '../../src/store/writer';

let n = 0;
const fresh = (opts: Partial<Parameters<typeof EventStore.open>[0]> = {}) =>
  EventStore.open({ name: `test-store-${++n}`, app: '0.1.0-test', ...opts });

const exposure = (item = 'lx.hola'): EventInput => ({ type: 'exposure', items: [item], source: 'intro', ref: 'act.x' });
const quota = () => new DOMException('full', 'QuotaExceededError');

describe('event writer (ARC-06)', () => {
  test('stamps id, ts, day, dev, seq, app and schema, and commits', async () => {
    const clock = new ManualClock(Date.UTC(2026, 11, 13, 15));
    const s = await fresh({ clock });
    const r = await s.append({ ...exposure(), session: 's1' });
    expect(r.saved).toBe(true);
    const e = r.event;
    expect(e.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(e).toMatchObject({ ts: clock.t, day: schedulingDay(clock.t), dev: s.device, seq: 1, app: '0.1.0-test', schema: 1, session: 's1' });
    expect(await s.count()).toBe(1);
    expect((await s.db.get('events', e.id))?.type).toBe('exposure');
  });

  test('appendAll saves every event of a batch or none (a skipped unit, S45)', async () => {
    const clock = new ManualClock(1_800_000_000_000);
    const name = `test-store-batch-${++n}`;
    const s = await EventStore.open({ name, clock });
    const rs = await s.appendAll(['a', 'b', 'c'].map((x) => exposure(x)));
    expect(rs.map((r) => r.event.seq)).toEqual([1, 2, 3]);
    expect(await s.count()).toBe(3);
    expect(await s.appendAll([])).toEqual([]);
    s.close();
    let seen = 0;
    const broken = await EventStore.open({ name, clock, beforeCommit: () => { if (++seen === 3) throw new Error('crash'); } });
    await expect(broken.appendAll(['d', 'e', 'f'].map((x) => exposure(x)))).rejects.toThrow('crash');
    expect(await broken.count()).toBe(3);
    broken.close();
    // Storage full in the middle: the whole batch waits in memory and is saved together later.
    let full = true;
    let k = 0;
    const q = await EventStore.open({ name, clock, beforeCommit: () => { if (full && ++k === 2) throw quota(); } });
    expect((await q.appendAll(['g', 'h'].map((x) => exposure(x)))).map((r) => r.saved)).toEqual([false, false]);
    expect(await q.count()).toBe(3);
    expect(q.pending()).toHaveLength(2);
    full = false;
    expect(await q.retryPending()).toBe(true);
    expect(await q.count()).toBe(5);
  });

  test('ts never goes back, even when the clock jumps backwards', async () => {
    const clock = new ManualClock(1_800_000_000_000);
    const s = await fresh({ clock });
    const a = (await s.append(exposure())).event;
    clock.advance(-3_600_000);
    const b = (await s.append(exposure())).event;
    const c = (await s.append(exposure())).event;
    expect(b.ts).toBe(a.ts + 1);
    expect(c.ts).toBe(a.ts + 2);
    expect([a.seq, b.seq, c.seq]).toEqual([1, 2, 3]);
  });

  test('concurrent appends keep call order', async () => {
    const s = await fresh({ clock: new ManualClock(1_800_000_000_000) });
    const rs = await Promise.all(['a', 'b', 'c', 'd'].map((x) => s.append(exposure(x))));
    expect(rs.map((r) => r.event.seq)).toEqual([1, 2, 3, 4]);
    expect((await s.all()).map((e) => (e.type === 'exposure' ? e.items[0] : ''))).toEqual(['a', 'b', 'c', 'd']);
  });

  test('device id, last seq and last ts survive a reopen', async () => {
    const clock = new ManualClock(1_800_000_000_000);
    const name = `test-store-reopen-${++n}`;
    const s1 = await EventStore.open({ name, clock });
    await s1.append(exposure());
    await s1.append(exposure());
    s1.close();
    clock.advance(-10_000);
    const s2 = await EventStore.open({ name, clock });
    expect(s2.device).toBe(s1.device);
    const e = (await s2.append(exposure())).event;
    expect(e.seq).toBe(3);
    expect(e.ts).toBe(1_800_000_000_002);
  });

  test('all() returns events in (ts, dev, seq) order', async () => {
    const s = await fresh({ clock: new ManualClock(1_800_000_000_000) });
    await s.db.put('events', { ...(await s.append(exposure())).event, id: 'zz', ts: 1, seq: 99 });
    const all = await s.all();
    expect(all[0]?.id).toBe('zz');
  });

  test('commit listeners hear each saved event', async () => {
    const s = await fresh();
    const heard: string[] = [];
    s.onCommit((e) => heard.push(e.id));
    const { event } = await s.append(exposure());
    expect(heard).toEqual([event.id]);
  });
});

describe('quota handling (ARC-05)', () => {
  test('a storage-full write keeps the event pending, tells the listeners, and retries in order', async () => {
    let full = true;
    const s = await fresh({ beforeCommit: () => { if (full) throw quota(); } });
    const told: number[] = [];
    s.onQuota((q) => told.push(q.pending));
    const a = await s.append(exposure('a'));
    expect(a.saved).toBe(false);
    const b = await s.append(exposure('b'));
    expect(b.saved).toBe(false);
    expect(told).toEqual([1, 2]);
    expect(s.pending().map((e) => e.seq)).toEqual([1, 2]);
    expect(await s.count()).toBe(0);
    expect((await s.all()).length).toBe(2);
    full = false;
    expect(await s.retryPending()).toBe(true);
    expect(s.pending()).toEqual([]);
    expect((await s.all()).map((e) => e.seq)).toEqual([1, 2]);
    expect(await s.count()).toBe(2);
  });

  test('the next append flushes earlier pending events first', async () => {
    let full = true;
    const s = await fresh({ beforeCommit: () => { if (full) throw quota(); } });
    await s.append(exposure('a'));
    full = false;
    const r = await s.append(exposure('b'));
    expect(r.saved).toBe(true);
    expect(await s.count()).toBe(2);
  });

  test('other write errors are not swallowed', async () => {
    const s = await fresh({ beforeCommit: () => { throw new Error('boom'); } });
    await expect(s.append(exposure())).rejects.toThrow('boom');
    expect(s.pending()).toEqual([]);
  });

  test('quota errors are recognised by name or legacy code', () => {
    expect(isQuotaError(quota())).toBe(true);
    expect(isQuotaError({ code: 22 })).toBe(true);
    expect(isQuotaError(new Error('x'))).toBe(false);
    expect(isQuotaError(null)).toBe(false);
  });
});

describe('persistence request (ARC-07)', () => {
  test('stores the result and the scheduling day in meta', async () => {
    const s = await fresh();
    const now = Date.UTC(2026, 11, 13, 12);
    expect(await requestPersistence(s, now, { persist: () => Promise.resolve(true) })).toBe(true);
    expect(await s.getMeta('persist')).toEqual({ result: true, date: schedulingDay(now) });
    expect(await requestPersistence(s, now, { persist: () => Promise.reject(new Error('no')) })).toBe(false);
    expect(await requestPersistence(s, now, {})).toBe(false);
  });
});
