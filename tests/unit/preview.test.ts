import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { Unit } from '../../src/content/types';
import { checksOpen, eventsBefore, nextSession, unitProgress } from '../../src/planner';
import type { AppEvent, EventInput, Step } from '../../src/store/events';
import { EventStore } from '../../src/store/writer';

const units = ['L0-U01', 'L0-U02', 'L1-U04'].map((id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit);
const [first, second, third] = units as [Unit, Unit, Unit];
let seq = 0;
const stamp = (es: EventInput[]) => es.map((e) => ({ id: `e${++seq}`, dev: 'd', seq, ts: seq, day: '2026-12-22', ...e }) as AppEvent);
const progress = (evs: AppEvent[]) => unitProgress(units, evs.filter((e): e is Step => e.type === 'step'));

describe('eventsBefore: a preview starts a lesson as if everything before it was done', () => {
  test('earlier units, their checks and earlier sessions are done; the lesson itself is not', () => {
    const p = progress(stamp(eventsBefore(units, third, 3, [])));
    expect(p.get(first.id)?.checkDay).toBeDefined();
    expect(p.get(second.id)?.lastSessionDay).toBeDefined();
    expect([...(p.get(third.id)?.completed.keys() ?? [])]).toEqual([1, 2]);
    expect(nextSession(units, p, '2027-01-22')).toMatchObject({ n: 3, open: true });
  });

  test('without a session number every session is done and only the check is open', () => {
    const p = progress(stamp(eventsBefore(units, second, undefined, [])));
    expect(checksOpen(units, p).map((u) => u.id)).toEqual([second.id]);
  });

  test('what is already in the log is not written twice, and going back writes nothing', () => {
    const evs = stamp(eventsBefore(units, third, 3, []));
    expect(eventsBefore(units, third, 3, evs)).toEqual([]);
    expect(eventsBefore(units, first, 1, evs)).toEqual([]);
  });
});

describe('the preview keeps its own log', () => {
  const kept = new Map<string, string>();
  beforeEach(() => {
    kept.clear();
    vi.resetModules();
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) });
  });
  const load = async () => {
    vi.resetModules();
    return { ...(await import('../../src/app/preview')), ...(await import('../../src/app/state')) };
  };
  const seen: EventInput = { type: 'exposure', items: ['lx.hola'], source: 'intro', ref: 'act.x' };

  test('the learner\'s log is untouched, a reload keeps the preview, and a new preview starts empty', async () => {
    const own = await EventStore.open({ app: 't' });
    await own.append(seen);

    let app = await load();
    expect(app.preview.value).toBe(false);
    app.setPreview(true);
    app = await load();
    expect(app.preview.value).toBe(true);
    await app.openStore();
    expect(app.events.value).toEqual([]);
    await app.appendAll([seen, seen, seen]);
    expect(await own.count()).toBe(1);

    app = await load();
    await app.openStore();
    expect(app.events.value).toHaveLength(3);

    app.setPreview(false);
    app = await load();
    await app.openStore();
    expect(app.preview.value).toBe(false);
    expect(app.events.value).toHaveLength(1);

    app.setPreview(true);
    app = await load();
    await app.openStore();
    expect(app.events.value).toEqual([]);
    expect(await own.count()).toBe(1);
  });

  test('leaving clears what the preview held, recordings too, and so does clearing it by hand', async () => {
    const recording = { id: 'r1', created: 1, pinned: false, blob: new Blob(['x']), mime: 'audio/webm' };
    const left = async () => {
      const s = await EventStore.open({ app: 't', name: 'learn-spanish-preview' });
      const n = (await s.db.count('recordings')) + (await s.count());
      s.close();
      return n;
    };
    let app = await load();
    app.setPreview(true);
    app = await load();
    await app.openStore();
    await app.append(seen);
    await app.store.value?.db.put('recordings', recording);
    expect(await left()).toBe(2);
    app.setPreview(false);
    app = await load();
    await app.openStore();
    await vi.waitFor(async () => expect(await left()).toBe(0));

    const s = await EventStore.open({ app: 't', name: 'learn-spanish-preview' });
    await s.db.put('recordings', recording);
    s.close();
    await app.clearPreview();
    expect(await left()).toBe(0);
  });

  test('storage that is blocked means no preview', async () => {
    vi.stubGlobal('sessionStorage', { getItem: () => { throw new Error('blocked'); } });
    expect((await load()).preview.value).toBe(false);
  });
});
