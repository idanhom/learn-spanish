import 'fake-indexeddb/auto';
import { describe, expect, test } from 'vitest';
import { applyImport, applyUndo, backupPayload } from '../../src/backup/apply';
import { decodeBackup, toBase64Url } from '../../src/backup/payload';
import { ManualClock } from '../../src/core/clock';
import { listRecordings, saveRecording, toBackupRecordings } from '../../src/recorder/storage';
import { rebuild } from '../../src/scheduler/replay';
import { latestSnapshot, wipeAll } from '../../src/store/admin';
import type { AppEvent } from '../../src/store/events';
import { CardProjection } from '../../src/store/projections/cards';
import { EventStore } from '../../src/store/writer';
import { review, stamp } from './helpers/logs';

let n = 0;
const T = Date.UTC(2026, 11, 13, 15);
const DAY = 86_400_000;
const open = (clock = new ManualClock(T)) => EventStore.open({ name: `apply-${++n}`, app: 'test', clock });
const ids = (es: readonly AppEvent[]) => es.map((e) => `${e.id}|${e.ts}`);

async function seeded(clock: ManualClock) {
  const s = await open(clock);
  for (let i = 0; i < 6; i++) {
    clock.t += 60_000;
    await s.append(review([`lx.w${i % 3}:audio_meaning`], i % 4 === 0 ? 1 : 3));
  }
  await s.append({ type: 'kit', question: 'pk.1', text: 'Me llamo Ana' });
  return s;
}

describe('import written to the store (ARC-12, verify-browser step 4)', () => {
  test('export, delete all data, import with merge: the same log and the same card states', async () => {
    const clock = new ManualClock(T);
    const s = await seeded(clock);
    const p = await CardProjection.start(s);
    const before = await s.all();
    const payload = await backupPayload(before, [], true);
    await wipeAll(s);
    expect(await s.all()).toEqual([]);
    const decoded = await decodeBackup(payload);
    if (!decoded.ok) throw new Error(decoded.error);
    const r = await applyImport(s, p, decoded.data, 'merge', clock.now());
    expect(r.added).toBe(before.length);
    expect(ids(r.events)).toEqual(ids(before));
    expect([...p.state.cards.keys()].sort()).toEqual([...rebuild(before).cards.keys()].sort());
    // A new answer after the import goes after every imported event.
    const next = await s.append(review(['lx.w0:audio_meaning'], 3));
    expect(next.event.ts).toBeGreaterThan(Math.max(...before.map((e) => e.ts)));
  });

  test('merge with another device keeps both logs; replace then undo restores this device', async () => {
    const clock = new ManualClock(T);
    const s = await seeded(clock);
    const p = await CardProjection.start(s);
    const mine = await s.all();
    const other = [stamp(review(['lx.x:text_meaning'], 3), T - DAY, 'dev-other'), stamp(review(['lx.y:text_meaning'], 1), T - DAY + 1, 'dev-other')];
    const merged = await applyImport(s, p, { events: other, recordings: [] }, 'merge', clock.now());
    expect(merged.added).toBe(2);
    expect(merged.events.length).toBe(mine.length + 2);
    expect(p.card('lx.x:text_meaning')).toBeDefined();
    const replaced = await applyImport(s, p, { events: other, recordings: [] }, 'replace', clock.now());
    expect(ids(replaced.events)).toEqual(ids(other));
    expect(await latestSnapshot(s, clock.now())).toBeDefined();
    const undone = await applyUndo(s, p, clock.now());
    expect(undone?.length).toBe(mine.length + 2);
    expect(await latestSnapshot(s, clock.now() + 8 * DAY)).toBeUndefined();
  });

  test('recordings travel only when ticked and are restored once', async () => {
    const clock = new ManualClock(T);
    const s = await seeded(clock);
    await saveRecording(s, { id: 'r1', created: T, pinned: true, mime: 'audio/webm', blob: new Blob([new Uint8Array([1, 2, 3])]), task: 'repeat', pin: 'first' });
    const recs = await toBackupRecordings(await listRecordings(s));
    expect(recs[0]).toMatchObject({ id: 'r1', task: 'repeat', pin: 'first', data: toBase64Url(new Uint8Array([1, 2, 3])) });
    const without = await decodeBackup(await backupPayload(await s.all(), recs, false));
    expect(without.ok && without.data.recordings.length).toBe(0);
    expect(without.ok && without.data.events.some((e) => e.type === 'kit')).toBe(false);
    const withRecs = await decodeBackup(await backupPayload(await s.all(), recs, true));
    if (!withRecs.ok) throw new Error('decode');
    await wipeAll(s);
    const r = await applyImport(s, null, withRecs.data, 'merge', clock.now());
    expect(r.recordings).toBe(1);
    const back = await listRecordings(s);
    expect(back[0]?.task).toBe('repeat');
    expect([...new Uint8Array(await (back[0] as { blob: Blob }).blob.arrayBuffer())]).toEqual([1, 2, 3]);
  });
});
