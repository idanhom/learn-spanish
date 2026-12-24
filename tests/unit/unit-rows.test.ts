import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { unitRows, type RowsInput } from '../../src/screens/unitRows';

const load = (id: string) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit;
const scenes = load('L0-U01');
// A unit without scenes: taken out here, because every unit gets them sooner or later.
const { play: _scenes, ...classic }: Unit = load('L0-U03');
const rows = (unit: Unit, o: Partial<RowsInput> = {}) => unitRows({ unit, completed: new Map(), skipped: false, next: null, preview: false, ...o });
const done = (...ns: number[]) => new Map(ns.map((n) => [n, '2026-12-20']));

describe('the unit page has one list (S59)', () => {
  test('one row for each session, in order, with the scene in the row of its session', () => {
    for (const unit of [scenes, classic]) expect(rows(unit).map((r) => r.n)).toEqual(unit.sessions.map((s) => s.n));
    expect(rows(scenes).every((r) => r.scene?.session === r.n)).toBe(true);
    expect(rows(classic).every((r) => r.scene === undefined)).toBe(true);
    expect(rows(scenes)[0]?.title).toBe(scenes.play?.scenes[0]?.title_en);
    expect(rows(classic)[0]?.title).toBe(classic.sessions[0]?.title_en);
  });

  test('exactly one main button: the next session, played as its scene when it has one', () => {
    const played = rows(scenes, { completed: done(1), next: { n: 2, open: true } });
    expect(played.filter((r) => r.main).map((r) => [r.n, r.action, r.classic])).toEqual([[2, 'scene', true]]);
    expect(played[0]).toMatchObject({ state: 'done', day: '2026-12-20', action: 'scene', main: false, classic: false });
    expect(played[2]).toMatchObject({ state: 'later', action: null, main: false });
    const plain = rows(classic, { completed: done(1), next: { n: 2, open: true } });
    expect(plain.filter((r) => r.main).map((r) => [r.n, r.action, r.classic])).toEqual([[2, 'session', false]]);
    expect(plain[0]?.action).toBeNull();
  });

  test('a session that opens tomorrow says when; a scene that can be played today does not say it opens tomorrow', () => {
    const next = { n: 2, open: false, opensOn: '2026-12-24' };
    expect(rows(classic, { completed: done(1), next })[1]).toMatchObject({ state: 'opens', opensOn: '2026-12-24', action: null, main: false });
    expect(rows(scenes, { completed: done(1), next })[1]).toMatchObject({ state: 'next', action: 'scene', main: true, classic: false });
  });

  test('a unit that is not next offers its first scene quietly and no classic session', () => {
    expect(rows(scenes).filter((r) => r.action).map((r) => [r.n, r.main])).toEqual([[1, false]]);
    expect(rows(classic).some((r) => r.action)).toBe(false);
  });

  test('a skipped unit says so in every row', () => {
    expect(rows(classic, { skipped: true }).every((r) => r.state === 'skipped' && !r.main)).toBe(true);
  });

  test('looking around, everything opens and nothing is marked as done', () => {
    const all = rows(scenes, { preview: true, completed: done(1), next: { n: 2, open: true } });
    expect(all.every((r) => r.action === 'scene' && r.classic && !r.main && r.state === 'open')).toBe(true);
    expect(rows(classic, { preview: true }).every((r) => r.action === 'session' && !r.classic)).toBe(true);
  });
});
