/** What the engine does after units are skipped (S45, S46): the lesson opens, words come back slowly, a skip can be undone. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { PLACEOUT_DAILY } from '../../src/config';
import type { Unit } from '../../src/content/types';
import { addDays, schedulingDay } from '../../src/core/day';
import { itemStates, skillEstimates } from '../../src/learner';
import {
  cancelPlaceOutEvent, placeOutEvents, placedOutCards, plan, planContext, probesDue, sessionChoices, unitProgress,
} from '../../src/planner';
import { itemTrial } from '../../src/planner/trials';
import { medianReviewSeconds } from '../../src/scheduler/forecast';
import { applyEvent, emptyState, rebuild } from '../../src/scheduler/replay';
import { computeUnlocks } from '../../src/scheduler/unlocks';
import type { AppEvent, Step } from '../../src/store/events';
import { playedOnce, unlockedEpisodes } from '../../src/story/plan';
import { review, stamp } from './helpers/logs';
import { DAY, HOUR, T0, completeSession, graded } from './helpers/planner';

const course = JSON.parse(readFileSync('content/course.json', 'utf8')) as { stages: { units: string[] }[] };
const files = new Set(readdirSync('content/units'));
const units = course.stages.flatMap((s) => s.units).filter((id) => files.has(`${id}.json`))
  .map((id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit);
const skip = (n: number, ts = T0): AppEvent[] => units.slice(0, n).flatMap((u) => placeOutEvents(u)).map((e, i) => stamp(e, ts + i));
const stepsOf = (evs: AppEvent[]) => evs.filter((e): e is Step => e.type === 'step');
const first = units[0] as Unit;
/** The lesson of a plan, as its playable scene or as its classic lesson (S48). */
const lesson = (s: ReturnType<typeof plan>) => s.steps.flatMap((x) => (x.type === 'unit' ? [{ unit: x.unit, n: x.n }] : x.type === 'scene' ? [{ unit: x.unit, n: x.scene.session }] : []))[0];

describe('skipped words come back a few a day (S46)', () => {
  test('one queue over every skipped unit, the nearest unit first, listening before reading', () => {
    const cards = placedOutCards(units, skip(8), T0 + HOUR);
    expect(cards.size).toBe(units.slice(0, 8).reduce((s, u) => s + u.lexicon.length * 2, 0));
    const today = [...cards].filter(([, c]) => schedulingDay(c.due.getTime()) <= schedulingDay(T0)).map(([id]) => id);
    expect(today).toHaveLength(PLACEOUT_DAILY);
    const nearest = new Set((units[7] as Unit).lexicon.map((l) => l.id));
    for (const id of today) {
      expect(nearest.has(id.split(':')[0] as string)).toBe(true);
      expect(id.endsWith(':audio_meaning')).toBe(true);
    }
    const perDay = new Map<string, number>();
    for (const c of cards.values()) perDay.set(schedulingDay(c.due.getTime()), (perDay.get(schedulingDay(c.due.getTime())) ?? 0) + 1);
    expect(Math.max(...perDay.values())).toBe(PLACEOUT_DAILY);
  });

  test('missed days never pile up, and the day\'s share counts what was reviewed', () => {
    const evs = skip(6);
    const due = (events: AppEvent[], now: number) => [...placedOutCards(units, events, now).values()].filter((c) => c.due.getTime() <= now).length;
    expect(due(evs, T0 + 20 * DAY)).toBe(PLACEOUT_DAILY);
    const ids = [...placedOutCards(units, evs, T0 + HOUR)].filter(([, c]) => c.due.getTime() <= T0 + HOUR).map(([id]) => id);
    const done = [...evs, ...ids.map((id, i) => graded([id], 3, T0 + HOUR + i * 1000))];
    expect(due(done, T0 + 2 * HOUR)).toBe(0);
    expect(due(done, T0 + DAY)).toBe(PLACEOUT_DAILY);
  });

  test.each([1, 2, 3, 4, 6, 8, 12])('after skipping %i units the next unit\'s first lesson opens the same day', (n) => {
    const s = plan({ now: T0 + HOUR, events: skip(n), units });
    expect(s.release?.release).toBe(true);
    expect(lesson(s)).toEqual({ unit: (units[n] as Unit).id, n: 1 });
    const classic = plan({ now: T0 + HOUR, events: skip(n), units, classic: true });
    expect(classic.steps.find((x) => x.type === 'unit')).toMatchObject({ unit: (units[n] as Unit).id, n: 1 });
    // Reviews run from the first session on: the skipped words are not new to the learner (APP-14 does not apply).
    expect(s.steps.some((x) => x.type === 'review')).toBe(true);
    expect(s.steps.some((x) => x.type === 'reencounter')).toBe(false);
  });
});

describe('a skipped word that is still known is not new (S46)', () => {
  const evs = skip(2);
  const id = `${first.lexicon[0]?.id}:audio_meaning`;
  const days = (events: AppEvent[]) => ((rebuild(events).cards.get(id)?.due.getTime() ?? 0) - T0) / DAY;

  test('Good on its first review counts as Easy; a miss, a second review and a studied word do not change', () => {
    const good = days([...evs, graded([id], 3, T0 + HOUR)]);
    expect(good).toBe(days([...evs, graded([id], 4, T0 + HOUR)]));
    expect(good).toBeGreaterThan(days([graded([id], 3, T0 + HOUR)]) + 3);
    expect(days([...evs, graded([id], 1, T0 + HOUR)])).toBe(days([graded([id], 1, T0 + HOUR)]));
    expect(rebuild([...evs, graded([id], 3, T0 + HOUR), graded([id], 3, T0 + 9 * DAY)]).history.get(id)?.map((h) => h.rating)).toEqual([4, 3]);
  });

  test('a cancelled skip no longer counts, and folding one event at a time equals a rebuild', () => {
    const all = [...evs, stamp(cancelPlaceOutEvent(first.id), T0 + HOUR), graded([id], 3, T0 + 2 * HOUR)];
    expect(rebuild(all).history.get(id)?.[0]?.rating).toBe(3);
    const s = emptyState();
    const log = [...evs, graded([id], 3, T0 + HOUR)];
    for (const e of log) expect(applyEvent(s, e)).toBe('ok');
    expect(s).toEqual(rebuild(log));
  });
});

describe('a skipped unit was never studied', () => {
  test('its episode is open but not played, and nothing offers to replay it', () => {
    const evs = skip(units.length);
    expect(unlockedEpisodes(units, evs)).toHaveLength(units.length);
    expect(playedOnce(first, evs)).toBe(false);
    expect(playedOnce(first, [...evs, ...completeSession(first, 1, T0 + DAY)])).toBe(true);
    const ctx = planContext({ now: T0 + HOUR, events: evs, units });
    expect(sessionChoices(ctx).filter((c) => c.kind === 'conversation' || c.kind === 'replay')).toEqual([]);
    const s = plan({ now: T0 + HOUR, events: evs, units, size: 'minimum' });
    expect(s.steps.some((x) => x.type === 'listening')).toBe(false);
  });

  test('no unit check 21 to 35 days later', () => {
    const evs = skip(6);
    const day = addDays(schedulingDay(T0), 25);
    expect(probesDue(units, stepsOf(evs), unitProgress(units, stepsOf(evs)), T0 + 25 * DAY, day)).toEqual([]);
  });

  test('the answers of the check are evidence only: no cards, no skill estimate, no recall day, no review time', () => {
    const ctx = planContext({ now: T0, events: skip(2), units });
    const item = first.check.items.find((i) => i.type === 'cloze' && i.targets?.some((t) => t.startsWith('gr.')));
    if (!item) throw new Error('no cloze');
    const o = { unit: first.id, cat: ctx.cat, unlocks: ctx.unlocks };
    expect(itemTrial(item, { ...o, context: 'check' }).cards.length).toBeGreaterThan(0);
    expect(itemTrial(item, { ...o, context: 'placeout' }).cards).toEqual([]);
    const r = stamp(review([], 3, { context: 'placeout', targets: ['lx.hola'], ms: 90_000 }), T0);
    expect(skillEstimates([r], new Map(), T0).reading.measured).toBe(false);
    expect(itemStates([r]).get('lx.hola')).toMatchObject({ state: 'met', recallDays: [] });
    expect(medianReviewSeconds([r])).toBe(10);
  });
});

describe('taking a skipped unit after all (S45)', () => {
  const evs = skip(3);
  const second = units[1] as Unit;
  const after = [...evs, stamp(cancelPlaceOutEvent(second.id), T0 + HOUR)];

  test('the unit is next again, its words are not met and its episode is closed', () => {
    const p = unitProgress(units, stepsOf(after));
    expect(p.get(second.id)?.placedOut).toBe(false);
    expect(p.get(second.id)?.completed.size).toBe(0);
    expect(p.get(first.id)?.placedOut).toBe(true);
    const s = plan({ now: T0 + 2 * HOUR, events: after, units });
    expect(lesson(s)).toEqual({ unit: second.id, n: 1 });
    const states = itemStates(after);
    const cards = placedOutCards(units, after, T0 + 2 * HOUR);
    const unlocks = computeUnlocks(after);
    for (const { id } of second.lexicon) {
      expect(states.has(id)).toBe(false);
      expect(cards.has(`${id}:audio_meaning`)).toBe(false);
      expect(unlocks.isUnlocked(`${id}:audio_meaning`)).toBe(false);
    }
    expect(unlockedEpisodes(units, after).map((u) => u.id)).toEqual([first.id, (units[2] as Unit).id]);
  });

  test('the latest event wins: skipping it again after that counts, in any array order', () => {
    const again = [...placeOutEvents(second).map((e, i) => stamp(e, T0 + 3 * HOUR + i)), ...after];
    expect(unitProgress(units, stepsOf(again)).get(second.id)?.placedOut).toBe(true);
    expect(itemStates(again).has(second.lexicon[0]?.id as string)).toBe(true);
  });
});
