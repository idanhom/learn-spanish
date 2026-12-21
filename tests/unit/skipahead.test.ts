/** The skip-ahead test's state, rebuilt from the log (S45): what is asked next, what passes, where it stops. */
import { describe, expect, test } from 'vitest';
import { SKIP_LIMIT_MINUTES } from '../../src/config';
import type { Item, Unit } from '../../src/content/types';
import {
  placeOutEvents, sessionChoices, planContext, skipAcceptEvents, skipDeclineEvent, skipOffered, skipOpen, skipStartEvent, skipState,
} from '../../src/planner';
import type { AppEvent, Review } from '../../src/store/events';
import { decodeBackup, encodeBackup } from '../../src/backup';
import { linkFits } from '../../src/backup/link';
import { stamp } from './helpers/logs';
import { DAY, HOUR, T0, completeSession, fixtureUnit } from './helpers/planner';

/** Units with made-up check items: `t` items are typed, the others tapped. */
function fake(id: string): Unit {
  const l0 = id.startsWith('L0');
  const names = l0 ? ['t1', 'a1', 'r1', 'r2'] : ['t1', 't2', 'a1', 'a2', 'r1', 'r2', 'r3'];
  const item = (n: string): Item => (n.startsWith('t')
    ? { id: `it.${id}.${n}`, type: 'cloze', text_es: '___', answers: ['x'], prompt_kind: 'cue', targets: [] }
    : { id: `it.${id}.${n}`, type: 'choice', prompt_en: 'x', options: ['a', 'b'], answer: 0, targets: [] }) as unknown as Item;
  const core = names.slice(0, l0 ? 2 : 4).map((n) => `it.${id}.${n}`);
  const reserve = names.slice(l0 ? 2 : 4).map((n) => `it.${id}.${n}`);
  const activities = fixtureUnit.activities.map((a) => ({ ...a, id: `${a.id}.${id}` }));
  return { ...fixtureUnit, id, title: id, activities, check: { ...fixtureUnit.check, items: names.map(item), skip: { core, reserve } } } as Unit;
}
const L0 = ['L0-U01', 'L0-U02', 'L0-U03', 'L0-U04', 'L0-U05', 'L0-U06'];
const units = [...L0, 'L1-U01', 'L1-U02', 'L1-U03'].map(fake);

let clock = T0;
const answer = (item: string, ok: boolean, ms = 5000): AppEvent => {
  clock += ms;
  return stamp({
    type: 'review', item, unit: item.split('.')[1] as string, targets: [], cards: [], rating: ok ? 3 : 1, ms, format: 'recall', skill: 'reading', attempts: 1,
    hinted: false, check: ok ? 'exact' : 'wrong', rate: 1, captions: false, context: 'placeout',
  }, clock);
};
/** Runs the test to its end; `ok` decides each answer. */
function run(ok: (item: string) => boolean, o: { us?: Unit[]; before?: AppEvent[]; ms?: number; max?: number } = {}) {
  clock = T0;
  const us = o.us ?? units;
  const evs: AppEvent[] = [...(o.before ?? []), stamp(skipStartEvent(), clock++)];
  const asked: string[] = [];
  for (let i = 0; i < (o.max ?? 200); i++) {
    const s = skipState(us, evs);
    if (!s.next) break;
    asked.push(s.next.item.id);
    evs.push(answer(s.next.item.id, ok(s.next.item.id), o.ms));
  }
  return { evs, asked, state: skipState(us, evs) };
}
const unitOf = (id: string) => id.split('.')[1] as string;

describe('the walk (S45)', () => {
  test('everything right: L0 as one block of 12, then 4 a unit, no reserve, to the end', () => {
    const r = run(() => true);
    expect(r.asked).toHaveLength(12 + 3 * 4);
    expect(new Set(r.asked.slice(0, 12).map(unitOf)).size).toBe(6);
    expect(r.state).toMatchObject({ stop: 'end', start: null });
    expect(r.state.passed.map((u) => u.id)).toEqual(units.map((u) => u.id));
  });

  test('the block passes with 2 misses in different units, not with a unit at 0 of 2', () => {
    const two = run((i) => i !== 'it.L0-U02.t1' && i !== 'it.L0-U05.a1');
    expect(two.state.passed).toHaveLength(9);
    expect(two.asked).toHaveLength(24);
    const zero = run((i) => unitOf(i) !== 'L0-U04');
    expect(zero.state).toMatchObject({ stop: 'failed', start: { id: 'L0-U04' } });
    expect(zero.state.passed.map((u) => u.id)).toEqual(['L0-U01', 'L0-U02', 'L0-U03']);
  });

  test('a failed block goes on unit by unit with what was answered; no question twice', () => {
    const miss = new Set(['it.L0-U01.t1', 'it.L0-U02.t1', 'it.L0-U03.t1', 'it.L0-U03.r1']);
    const r = run((i) => !miss.has(i));
    expect(new Set(r.asked).size).toBe(r.asked.length);
    // U01 and U02 pass at 3 of 4 with their reserve; U03 has 2 misses.
    expect(r.state).toMatchObject({ stop: 'failed', start: { id: 'L0-U03' } });
    expect(r.state.passed.map((u) => u.id)).toEqual(['L0-U01', 'L0-U02']);
  });

  test('a beginner stops within a few questions and starts at the first unit', () => {
    const r = run(() => false);
    expect(r.state).toMatchObject({ stop: 'failed', passed: [], start: { id: 'L0-U01' } });
    expect(r.asked.length).toBeLessThanOrEqual(3);
  });

  test('an L1 unit passes at 5 of 7, stops at the third miss, and needs one typed answer right', () => {
    const upTo = (miss: string[]) => run((i) => unitOf(i) !== 'L1-U02' || !miss.some((m) => i.endsWith(`.${m}`)));
    expect(upTo(['a1', 'r1']).state.passed.map((u) => u.id)).toContain('L1-U02');
    const third = upTo(['a1', 'a2', 'r1']);
    expect(third.state).toMatchObject({ stop: 'failed', start: { id: 'L1-U02' } });
    expect(third.asked.filter((i) => unitOf(i) === 'L1-U02')).toHaveLength(5);
    // Both typed answers wrong, every tap right: 5 of 7, but recognition alone does not pass.
    expect(upTo(['t1', 't2']).state).toMatchObject({ stop: 'failed', start: { id: 'L1-U02' } });
  });

  test('"My answer is right" counts', () => {
    const r = run((i) => i !== 'it.L1-U01.t1', { max: 13 });
    const last = r.evs[r.evs.length - 1] as Review;
    expect(last.item).toBe('it.L1-U01.t1');
    const over = stamp({ type: 'override', review: last.id, rating: 3, reason: 'my_answer_right' }, clock + 1);
    const rest = [...r.evs, over, ...['t2', 'a1', 'a2'].map((x) => answer(`it.L1-U01.${x}`, true))];
    expect(skipState(units, rest).next?.unit.id).toBe('L1-U02');
    expect(skipState(units, rest.filter((e) => e !== over)).next?.item.id).toBe('it.L1-U01.r1');
  });
});

describe('time', () => {
  test('no unit starts after the limit; the one under way finishes; an unanswered unit is not failed', () => {
    const ms = (SKIP_LIMIT_MINUTES * 60_000) / 14 - 4000; // the limit falls after the 14th question, inside L1-U01
    const r = run(() => true, { ms });
    expect(r.asked).toHaveLength(16);
    expect(r.state).toMatchObject({ stop: 'time', start: { id: 'L1-U02' } });
    expect(r.state.passed).toHaveLength(7);
  });

  test('a question left open for an hour counts as one minute', () => {
    const r = run(() => true, { max: 3 });
    const evs = [...r.evs.slice(0, 3), answer(r.asked[2] as string, true, HOUR)];
    expect(skipState(units, evs).elapsedMs).toBeLessThan(2 * 60_000);
  });
});

describe('where it begins', () => {
  test('at the first unfinished unit, part-done included; units done later in the course are left alone', () => {
    const first = units[0] as Unit;
    const partDone = completeSession(first, 1, T0 - DAY);
    expect(skipState(units, [...partDone, stamp(skipStartEvent(), T0)]).tested[0]?.id).toBe('L0-U01');
    const skipped = placeOutEvents(first).map((e, i) => stamp(e, T0 - DAY + i));
    const r = run(() => true, { before: skipped });
    expect(r.state.tested[0]?.id).toBe('L0-U02');
    // With an L0 unit finished there is no block: 2 a unit, in order.
    expect(r.asked.slice(0, 4).map(unitOf)).toEqual(['L0-U02', 'L0-U02', 'L0-U03', 'L0-U03']);
  });

  test('a unit without test questions ends the test before it', () => {
    const us = units.map((u) => (u.id === 'L1-U02' ? { ...u, check: { ...u.check, skip: undefined } } : u)) as Unit[];
    expect(run(() => true, { us }).state).toMatchObject({ stop: 'end', start: { id: 'L1-U02' } });
  });
});

describe('open, finished, declined', () => {
  test('an open test is found again from the log alone, in the same place', () => {
    const r = run(() => true, { max: 5 });
    expect(skipOpen(units, r.evs, T0 + HOUR)).toBe(true);
    const reloaded = JSON.parse(JSON.stringify(r.evs)) as AppEvent[];
    expect(skipState(units, reloaded)).toEqual(r.state);
    expect(skipOpen(units, r.evs, T0 + 8 * DAY)).toBe(false);
    // A lesson taken since moves the learner on: the answers are old, and a new start begins afresh.
    expect(skipOpen(units, [...r.evs, ...completeSession(units[0] as Unit, 1, T0 + HOUR)], T0 + 2 * HOUR)).toBe(false);
    const again = [...r.evs, stamp(skipStartEvent(), T0 + 8 * DAY)];
    expect(skipState(units, again)).toMatchObject({ answered: 0 });
  });

  test('accepting places the chosen units and closes the test; choosing fewer places fewer', () => {
    const r = run((i) => unitOf(i) !== 'L1-U02');
    expect(r.state.passed).toHaveLength(7);
    const kept = skipAcceptEvents(r.state.passed.slice(0, 6)).map((e, i) => stamp(e, clock + 10 + i));
    const after = [...r.evs, ...kept];
    expect(skipOpen(units, after, clock + HOUR)).toBe(false);
    expect(skipState(units, [...after, stamp(skipStartEvent(), clock + HOUR)]).tested[0]?.id).toBe('L1-U01');
    expect(kept.filter((e) => e.type === 'exposure')).toHaveLength(6);
  });

  test('a backup after 12 skipped units holds the whole log and still fits a restore link', async () => {
    const many = Array.from({ length: 12 }, (_, i) => fake(i < 6 ? L0[i] as string : `L1-U0${i - 5}`));
    const r = run(() => true, { us: many });
    expect(r.state.passed).toHaveLength(12);
    const evs = [...r.evs, ...skipAcceptEvents(r.state.passed).map((e, i) => stamp(e, clock + i + 1))];
    const payload = await encodeBackup({ events: evs, recordings: [] });
    const back = await decodeBackup(payload);
    expect(back.ok && back.data.events).toEqual(evs);
    expect(linkFits(payload), `${payload.length} characters`).toBe(true);
  });

  test('offered until it is finished or declined, as the last choice, never the first', () => {
    const now = T0 + HOUR;
    expect(skipOffered(units, [], now)).toBe(true);
    expect(skipOffered(units, [stamp(skipDeclineEvent(), T0)], now)).toBe(false);
    const r = run(() => true, { max: 3 });
    expect(skipOffered(units, r.evs, now)).toBe(true);
    expect(skipOffered(units, [...r.evs, ...skipAcceptEvents([]).map((e, i) => stamp(e, clock + i + 1))], now)).toBe(false);
    const c = sessionChoices(planContext({ now, events: [], units }));
    expect(c.length).toBeLessThanOrEqual(4);
    expect(c[0]?.kind).toBe('continue');
    expect(c[c.length - 1]).toEqual({ kind: 'skip' });
  });
});
