import { describe, expect, test } from 'vitest';
import {
  capProbes, capReencounters, plan, planContext, reencounterDoneEvents, releaseDecision, reviewCap, sessionChoices, stepQueue, unitDoneEvents,
} from '../../src/planner';
import type { Session, SessionStep, Trial } from '../../src/planner/types';
import { newCard } from '../../src/scheduler/fsrs';
import { emptyState } from '../../src/scheduler/replay';
import type { AppEvent } from '../../src/store/events';
import { DAILY_MINUTES_DEFAULT, REVIEW_BUDGET_SHARE } from '../../src/config';
import { DAY, HOUR, T0, completeSession, completeUnit, fixtureUnit as unit, graded, introduce, reviewDay, sessionStart } from './helpers/planner';
import { stamp } from './helpers/logs';

const units = [unit];
const trialsOf = (s: Session, type: SessionStep['type']): Trial[] =>
  s.steps.flatMap((x) => (x.type === type && 'trials' in x ? x.trials : []));
const starts = (n: number, from = T0 - 10 * DAY) => Array.from({ length: n }, (_, i) => sessionStart(from + i * HOUR));

/** A learner past the first 3 sessions with `n` lexeme cards reviewed `daysAgo` days ago. */
function withCards(n: number, daysAgo: number): AppEvent[] {
  const ids = unit.lexicon.slice(0, n).map((l) => l.id);
  const t = T0 - daysAgo * DAY;
  return [...starts(3, t - HOUR), introduce(ids, t), ...ids.map((id, i) => graded([`${id}:audio_meaning`], 3, t + (i + 1) * 60_000))];
}

describe('session sizes', () => {
  test('a first standard session is the unit session with no review block (APP-14), then close', () => {
    const s = plan({ now: T0, events: [], units });
    expect(s.size).toBe('standard');
    expect(s.steps.map((x) => x.type)).toEqual([...unit.activities.filter((a) => a.session === 1).map(() => 'unit'), 'close']);
    expect(s.release?.release).toBe(true);
    expect(s.release?.newCards).toBe(unit.lexicon.filter((l) => l.session === 1).length * 2);
    // At the 25-minute default (S25) the first session's new cards fit the 40% budget.
    expect(s.release?.oversized).toBeFalsy();
    // The example unit now spreads its words over three sessions (8 in the first), which fits a short day too. A
    // unit that introduces 15 words in its first session, as the example did before, gives 30 new cards: at the
    // default they fit, on a 15-minute short day they pass 40% of 15 minutes, so only the oversized rule lets the
    // course start.
    const heavy = { ...unit, lexicon: unit.lexicon.map((l, i) => ({ ...l, session: i < 15 ? 1 : 2 })) } as typeof unit;
    const big = plan({ now: T0, events: [], units: [heavy] });
    expect(big.release?.newCards).toBe(30);
    expect(big.release?.oversized).toBeFalsy();
    const short = plan({ now: T0, events: [stamp({ type: 'settings', dailyMinutes: 15 }, T0 - HOUR)], units: [heavy] });
    expect(short.release).toMatchObject({ release: true, oversized: true });
  });

  test('minimum: up to 10 due reviews, lowest retrievability first (MOT-07)', () => {
    const events = withCards(15, 3);
    const s = plan({ now: T0, events, units, size: 'minimum' });
    const t = trialsOf(s, 'review');
    expect(t).toHaveLength(10);
    expect(t.map((x) => x.r ?? 0)).toEqual([...t.map((x) => x.r ?? 0)].sort((a, b) => a - b));
  });

  test('minimum with nothing due: one scene of the latest episode', () => {
    const events = [...completeSession(unit, 1, T0 - 2 * HOUR)];
    const s = plan({ now: T0, events, units, size: 'minimum' });
    expect(s.steps[0]?.type).toBe('listening');
  });

  test('short: due reviews only, within 5 minutes (MEM-28)', () => {
    const s = plan({ now: T0, events: withCards(19, 4), units, size: 'short', secondsPerReview: 26 });
    expect(s.steps.map((x) => x.type)).toEqual(['review', 'close']);
    expect(trialsOf(s, 'review').length).toBe(10); // 5 min / 30 s
  });

  test('standard after the first sessions: review block, then the next unit session', () => {
    const s = plan({ now: T0, events: withCards(5, 1), units });
    expect(s.steps[0]?.type).toBe('review');
    expect(s.steps.some((x) => x.type === 'unit')).toBe(true);
  });
});

describe('review cap, echo and budget', () => {
  test('MEM-13: 60 until 5 active days, then the median of the last 14', () => {
    const per = new Map<string, number>([['2026-02-01', 10]]);
    expect(reviewCap(per, '2026-03-01')).toBe(60);
    const five = new Map([['2026-02-01', 10], ['2026-02-02', 50], ['2026-02-03', 20], ['2026-02-04', 40], ['2026-02-05', 30]]);
    expect(reviewCap(five, '2026-03-01')).toBe(30);
  });

  test('due reviews beyond the cap stay due', () => {
    const events = [...withCards(19, 2), ...[0, 1, 2, 3, 4].flatMap((d) => reviewDay(-10 + d, 4))];
    const s = plan({ now: T0, events, units });
    expect(s.cap).toBe(4);
    expect(trialsOf(s, 'review')).toHaveLength(4);
    expect(s.dueCount).toBeGreaterThan(4);
  });

  test('echo: cards rated Again yesterday come back first and are not repeated in the review', () => {
    const events = [...withCards(6, 5), graded(['lx.hola:audio_meaning'], 1, T0 - DAY)];
    const s = plan({ now: T0, events, units });
    expect(s.steps[0]?.type).toBe('echo');
    expect(trialsOf(s, 'echo').map((t) => t.card)).toEqual(['lx.hola:audio_meaning']);
    expect(trialsOf(s, 'review').some((t) => t.card === 'lx.hola:audio_meaning')).toBe(false);
  });

  test('S17: new material is held when the 7-day forecast passes 40% of the daily goal', () => {
    const state = emptyState();
    for (let i = 0; i < 300; i++) state.cards.set(`lx.load${i}:audio_meaning`, newCard(T0 - DAY));
    const s = plan({ now: T0, events: starts(3), units, state });
    expect(s.release?.release).toBe(false);
    expect(s.release?.reason).toBe('budget');
    expect(s.notes).toContain('held_budget');
    expect(s.steps.some((x) => x.type === 'unit')).toBe(false);
  });

  test('S17: a light forecast releases; MEM-23 holds new material under 75% accuracy', () => {
    const ok = releaseDecision({ cards: [], newCards: 20, now: T0, firstAttempts: Array(20).fill(true) });
    expect(ok.release).toBe(true);
    expect(ok.limitMinutes).toBeCloseTo(REVIEW_BUDGET_SHARE * DAILY_MINUTES_DEFAULT);
    const low = releaseDecision({ cards: [], newCards: 20, now: T0, firstAttempts: Array(20).fill(false) });
    expect(low).toMatchObject({ release: false, reason: 'accuracy' });
    const events = [...starts(3), ...reviewDay(-1, 20, 10)];
    expect(plan({ now: T0, events, units }).notes).toContain('held_accuracy');
  });
});

describe('welcome back, extra, next session', () => {
  test('MOT-08: after 2 missed days, at most 5 minutes, 3 warm-ups at r >= 0.85, no overdue count', () => {
    const strong = unit.lexicon.slice(15, 18).map((l) => `${l.id}:text_meaning`);
    const events = [
      ...withCards(12, 12), introduce(strong.map((c) => c.split(':')[0] as string), T0 - 40 * DAY),
      ...[-40, -39, -30, -3].flatMap((d, i) => strong.map((c, j) => graded([c], 3, T0 + d * DAY + (i * 3 + j) * 60_000))),
    ];
    const s = plan({ now: T0, events, units, secondsPerReview: 16 });
    expect(s.size).toBe('welcome');
    expect(s.showDueCount).toBe(false);
    expect(s.notes).toContain('welcome_back');
    const t = trialsOf(s, 'review');
    expect(t.length).toBeLessThanOrEqual(15);
    expect(t.slice(0, 3).every((x) => (x.r ?? 0) >= 0.85)).toBe(true);
  });

  test('the welcome-back session is offered once: after it, the same day offers the lesson (MOT-08, autonomy)', () => {
    // Session 1 done 5 days ago, nothing since. Today opens with the short session.
    const events = [sessionStart(T0 - 5 * DAY), ...completeSession(unit, 1, T0 - 5 * DAY + 60_000), ...withCards(6, 5)];
    const before = planContext({ now: T0, events, units });
    expect(sessionChoices(before)[0]).toMatchObject({ kind: 'welcome' });
    expect(plan({ now: T0, events, units }).size).toBe('welcome');
    // The learner starts it. Whatever it held (even nothing due), the lesson is on offer afterwards, today.
    const after = [...events, stamp({ type: 'session_start', size: 'welcome', dueCount: 0 }, T0 + 1000)];
    const ctx = planContext({ now: T0 + 10 * 60_000, events: after, units });
    expect(sessionChoices(ctx)[0]).toMatchObject({ kind: 'continue', unit: unit.id, n: 2 });
    expect(plan({ now: T0 + 10 * 60_000, events: after, units }).size).toBe('standard');
  });

  test('one missed day is not a welcome back', () => {
    const s = plan({ now: T0, events: [...withCards(3, 5), ...reviewDay(-2, 1, 0, 'lx.zz')], units });
    expect(s.size).toBe('standard');
  });

  test('MEM-27: extra practice never shows an item reviewed in the last 60 minutes, at most 10 trials', () => {
    const events = [...withCards(19, 3), graded(['lx.hola:audio_meaning'], 3, T0 - 30 * 60_000)];
    const s = plan({ now: T0, events, units, size: 'extra' });
    const t = trialsOf(s, 'review');
    expect(t.length).toBeLessThanOrEqual(10);
    expect(t.some((x) => x.family === 'lx.hola')).toBe(false);
    expect(t.every((x) => x.context === 'extra')).toBe(true);
    expect(s.steps.some((x) => x.type === 'unit' || x.type === 'reencounter')).toBe(false);
  });

  test('session 2 opens once session 1 is complete and min_day_gap days have passed', () => {
    const events = completeSession(unit, 1, T0);
    expect(plan({ now: T0 + HOUR, events, units }).next).toMatchObject({ n: 2, open: false });
    expect(plan({ now: T0 + DAY, events, units }).next).toMatchObject({ n: 2, open: true });
  });

  test('the unit check opens once every session is complete, before the next unit', () => {
    const events = completeUnit(unit, T0, 2 * DAY);
    const s = plan({ now: T0 + DAY, events, units });
    expect(s.steps.some((x) => x.type === 'check')).toBe(true);
  });

  test('S36: the delayed check of an episode runs before that episode is replayed (GAM-16)', () => {
    const carriers = unit.episode.prediction.carriers;
    const events = [
      sessionStart(T0), ...completeSession(unit, 1, T0 + 60_000), introduce(carriers, T0 + 120_000),
      ...carriers.map((c, i) => graded([`${c}:text_meaning`], 3, T0 + 180_000 + i * 1000)),
    ];
    const s = plan({ now: T0 + 26 * HOUR, events, units });
    const probe = s.steps.findIndex((x) => x.type === 'probe' && x.probe.kind === 'episode');
    const replay = s.steps.findIndex((x) => x.type === 'reencounter' && x.re.kind === 'episode');
    expect(probe).toBeGreaterThanOrEqual(0);
    expect(replay).toBeGreaterThanOrEqual(0);
    expect(probe).toBeLessThan(replay);
  });

  test('S36: at most one unit delayed check and two episode checks a session; the rest stay due', () => {
    const p = (kind: 'episode' | 'unit', ref: string) => ({ kind, ref, unit: ref.replace('ep.', '') });
    const due = [p('episode', 'ep.L0-U01'), p('unit', 'L0-U01'), p('episode', 'ep.L0-U02'), p('unit', 'L0-U02'), p('episode', 'ep.L0-U03'), p('unit', 'L0-U03')];
    expect(capProbes(due).map((x) => `${x.kind}:${x.ref}`)).toEqual(['episode:ep.L0-U01', 'unit:L0-U01', 'episode:ep.L0-U02']);
    expect(capProbes([])).toEqual([]);
    // Three units finished 25 days ago: one session holds one of their 10-item checks, not all three.
    const clone = (id: string) => ({ ...unit, id, activities: unit.activities.map((a) => ({ ...a, id: a.id.replace('L0-U01', id) })) }) as typeof unit;
    const three = [unit, clone('L0-U02'), clone('L0-U03')];
    const events = three.flatMap((u, k) => [...unitDoneEvents(u).map((e, i) => stamp(e, T0 + k * HOUR + i * 1000)), ...reencounterDoneEvents(u).map((e, i) => stamp(e, T0 + 22 * DAY + k * HOUR + i * 1000))]);
    const s = plan({ now: T0 + 25 * DAY, events, units: three, size: 'standard' });
    expect(s.steps.filter((x) => x.type === 'probe' && x.probe.kind === 'unit').length).toBe(1);
  });

  test('S36: at most 3 re-encounters a session and one episode, the nearest window first', () => {
    const re = (kind: 'episode' | 'dialogue' | 'grammar', ref: string, stage: number) => ({ kind, ref, unit: 'L0-U01', stage });
    const due = [re('episode', 'ep.a', 3), re('episode', 'ep.b', 1), re('dialogue', 'dlg.a', 2), re('grammar', 'gr.a', 1), re('grammar', 'gr.b', 1), re('dialogue', 'dlg.b', 1)];
    const picked = capReencounters(due);
    expect(picked.map((r) => r.ref)).toEqual(['ep.b', 'gr.a', 'gr.b']);
    expect(capReencounters(due.slice(0, 2)).map((r) => r.ref)).toEqual(['ep.b']);
    expect(capReencounters([])).toEqual([]);
    // A plan never holds more than the cap.
    const events = completeUnit(unit, T0, 2 * DAY);
    const s = plan({ now: T0 + DAY, events, units });
    expect(s.steps.filter((x) => x.type === 'reencounter').length).toBeLessThanOrEqual(3);
  });

  test('with a unit check open, the main choice names the check, not the next lesson (S29)', () => {
    // A second unit after the fixture unit: its first lesson is open, but the session will hold the first unit's check.
    const second = {
      ...unit, id: 'L0-U02', title: 'Second',
      activities: unit.activities.map((a) => ({ ...a, id: a.id.replace('L0-U01', 'L0-U02') })),
    } as typeof unit;
    const two = [unit, second];
    const events = completeUnit(unit, T0, 2 * DAY);
    const ctx = planContext({ now: T0 + DAY, events, units: two });
    const s = plan({ now: T0 + DAY, events, units: two }, ctx);
    expect(s.steps.some((x) => x.type === 'check')).toBe(true);
    expect(s.steps.some((x) => x.type === 'unit')).toBe(false);
    const c = sessionChoices(ctx);
    expect(c[0]).toMatchObject({ kind: 'check', size: 'standard', unit: unit.id, title_en: unit.title });
    expect(c.some((x) => x.kind === 'continue')).toBe(false);
  });

  test('MOT-14: 2 to 4 choices, the next subgoal by name first', () => {
    const ctx = planContext({ now: T0, events: withCards(5, 1), units });
    const c = sessionChoices(ctx);
    expect(c.length).toBeGreaterThanOrEqual(2);
    expect(c.length).toBeLessThanOrEqual(4);
    expect(c[0]).toMatchObject({ kind: 'continue', title_en: unit.sessions[0]?.title_en });
  });

  test('no choice opens an empty session; a lesson that opens later is not offered as Continue', () => {
    const nonEmpty = (events: AppEvent[], now: number) => {
      const ctx = planContext({ now, events, units });
      const choices = sessionChoices(ctx);
      for (const c of choices) {
        if (c.size) expect(plan({ now, events, units, size: c.size }, ctx).steps.some((x) => x.type !== 'close'), c.kind).toBe(true);
      }
      return choices;
    };
    // Before the first lesson: the lesson, and no two-minute session (nothing is due, no episode to hear).
    const first = nonEmpty([], T0);
    expect(first[0]).toMatchObject({ kind: 'continue', n: 1 });
    expect(first.some((c) => c.kind === 'minimum')).toBe(false);
    // Session 1 done an hour ago; session 2 opens tomorrow, so nothing is offered under its name.
    const after = nonEmpty([sessionStart(T0), ...completeSession(unit, 1, T0 + 60_000)], T0 + HOUR);
    expect(after.some((c) => c.kind === 'continue' && c.n === 2)).toBe(false);
  });

  test('every step with trials gets a queue that runs to its end', () => {
    const events = withCards(10, 3);
    const ctx = planContext({ now: T0, events, units });
    const s = plan({ now: T0, events, units }, ctx);
    for (const step of s.steps) {
      const q = stepQueue(step, ctx);
      if (!q) continue;
      let n = 0;
      for (let t = q.next(); t; t = q.next()) {
        q.record(t.key, { correct: true });
        if (++n > 500) throw new Error('queue does not end');
      }
      expect(q.done).toBe(true);
    }
  });
});
