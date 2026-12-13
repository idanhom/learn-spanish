import { describe, expect, test } from 'vitest';
import {
  backupFileName, backupReminder, decodeBackup, encodeBackup, fromBase64Url, iosTabNotice, mergeEvents, planImport,
  readRestoreFragment, restoreLink, selectForBackup, sha256Hex, summarize, toBase64Url, undoAvailable, undoImport,
} from '../../src/backup';
import { rebuild } from '../../src/scheduler/replay';
import type { AppEvent } from '../../src/store/events';
import { stamp, syntheticLog } from './helpers/logs';
import { DAY, T0, completeSession, fixtureUnit } from './helpers/planner';

const log = syntheticLog('backup', 30, 8);
const BASE = 'http://127.0.0.1:4173/learn-spanish/';

describe('payload (ARC-10)', () => {
  test('round trip keeps every event and recording', async () => {
    const recordings = [{ id: 'r1', created: T0, pinned: true, mime: 'audio/webm', data: toBase64Url(new Uint8Array([1, 2, 3, 250])) }];
    const payload = await encodeBackup({ events: log, recordings });
    expect(payload).toMatch(/^learn-spanish-backup\.1\.1\.[0-9a-f]{64}\.[A-Za-z0-9_-]+$/);
    const back = await decodeBackup(payload);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.data.events).toEqual(log);
    expect(back.data.recordings).toEqual(recordings);
    expect([...fromBase64Url(recordings[0]?.data ?? '')]).toEqual([1, 2, 3, 250]);
  });

  test('the hash covers the compressed bytes; a changed body, a wrong name or a newer schema is refused', async () => {
    const payload = await encodeBackup({ events: log.slice(0, 5), recordings: [] });
    const parts = payload.split('.');
    const body = parts[4] as string;
    expect(parts[3]).toBe(await sha256Hex(fromBase64Url(body)));
    const flipped = body.slice(0, -2) + (body.endsWith('AA') ? 'BB' : 'AA');
    expect(await decodeBackup([...parts.slice(0, 4), flipped].join('.'))).toEqual({ ok: false, error: 'hash' });
    expect(await decodeBackup(payload.replace('learn-spanish-backup', 'learn-music-backup'))).toEqual({ ok: false, error: 'format' });
    expect(await decodeBackup(['learn-spanish-backup', '1', '2', ...parts.slice(3)].join('.'))).toEqual({ ok: false, error: 'newer' });
    expect(await decodeBackup('nonsense')).toEqual({ ok: false, error: 'format' });
  });

  test('personal entries and recordings go in only when ticked (ARC-08)', () => {
    const personal = [stamp({ type: 'kit', question: 'k1', text: 'Soy Ana' }, T0), stamp({ type: 'plan', ifThen: { cue: 'a', place: 'b', action: 'c' } }, T0 + 1)];
    const rec = [{ id: 'r', created: T0, pinned: false, mime: 'audio/webm', data: '' }];
    expect(selectForBackup([...log, ...personal], rec, false)).toEqual({ events: log, recordings: [] });
    expect(selectForBackup([...log, ...personal], rec, true).events).toHaveLength(log.length + 2);
  });
});

describe('restore link (ARC-11)', () => {
  test('offered only up to 32,768 characters, in the fragment', () => {
    expect(restoreLink('learn-spanish-backup.1.1.abc.def', BASE)).toBe(`${BASE}#restore=learn-spanish-backup.1.1.abc.def`);
    expect(restoreLink('x'.repeat(32_768), BASE)).not.toBeNull();
    expect(restoreLink('x'.repeat(32_769), BASE)).toBeNull();
    expect(readRestoreFragment('#restore=abc%2Edef')).toBe('abc.def');
    expect(readRestoreFragment('#/today')).toBeNull();
  });

  test('the file name carries the local date', () => {
    expect(backupFileName(new Date(2026, 2, 9, 23, 30).getTime())).toBe('learn-spanish-backup-2026-03-09.txt');
  });
});

describe('import (ARC-12)', () => {
  const a = syntheticLog('dev-a', 20, 6).filter((e) => e.dev === 'dev-a');
  const b = syntheticLog('dev-a', 20, 6).filter((e) => e.dev === 'dev-b');

  test('summary counts items, reviews and the date range', () => {
    const s = summarize({ events: log, recordings: [] });
    expect(s.reviews).toBe(log.filter((e) => e.type === 'review').length);
    expect(s.items).toBeGreaterThan(0);
    expect(s.from && s.to && s.from <= s.to).toBe(true);
  });

  test('merge is the union by id, and its replay equals the replay of both logs', () => {
    const merged = mergeEvents(a, [...b, ...a.slice(0, 3)]);
    expect(merged).toHaveLength(a.length + b.length);
    const both = rebuild([...a, ...b]);
    const fromMerge = rebuild(merged);
    expect([...fromMerge.cards.entries()]).toEqual([...both.cards.entries()]);
  });

  test('replace keeps only the backup; the pre-import log is the undo for 7 days', () => {
    const plan = planImport(a, { events: b, recordings: [] }, 'replace', T0);
    expect(plan.events.map((e) => e.id).sort()).toEqual(b.map((e) => e.id).sort());
    expect(plan.added).toBe(b.length);
    expect(undoAvailable(plan.snapshot, T0 + 6 * DAY)).toBe(true);
    expect(undoAvailable(plan.snapshot, T0 + 7 * DAY)).toBe(false);
    expect(undoImport(plan.snapshot).map((e) => e.id)).toEqual(mergeEvents([], a).map((e) => e.id));
    expect(planImport(a, { events: b, recordings: [] }, 'merge', T0).events).toHaveLength(a.length + b.length);
  });
});

describe('reminders', () => {
  const day = (n: number): AppEvent[] => completeSession(fixtureUnit, 1, T0 + n * DAY);

  test('not persisted: at every session end from the third active day', () => {
    expect(backupReminder(day(0), T0, false)).toBeNull();
    expect(backupReminder([...day(0), ...day(1)], T0 + DAY, false)).toBeNull();
    expect(backupReminder([...day(0), ...day(1), ...day(2)], T0 + 2 * DAY, false)).toEqual({ kind: 'unpersisted' });
  });

  test('persisted: 30 days after the last backup', () => {
    const events = [...day(0), ...day(1), ...day(2)];
    expect(backupReminder(events, T0 + 10 * DAY, true)).toBeNull();
    expect(backupReminder(events, T0 + 31 * DAY, true)).toMatchObject({ kind: 'persisted' });
    const backed = [...events, stamp({ type: 'backup', method: 'file', events: 3 }, T0 + 20 * DAY)];
    expect(backupReminder(backed, T0 + 31 * DAY, true)).toBeNull();
    expect(backupReminder(backed, T0 + 51 * DAY, true)).toMatchObject({ kind: 'persisted', daysSince: 31 });
  });

  test('iOS Safari tab notice at most weekly (ARC-09)', () => {
    const base = { ios: true, standalone: false, hasProgress: true, now: T0 };
    expect(iosTabNotice(base)).toBe(true);
    expect(iosTabNotice({ ...base, lastShown: T0 - 3 * DAY })).toBe(false);
    expect(iosTabNotice({ ...base, lastShown: T0 - 7 * DAY })).toBe(true);
    expect(iosTabNotice({ ...base, standalone: true })).toBe(false);
  });
});
