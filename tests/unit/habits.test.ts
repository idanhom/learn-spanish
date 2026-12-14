import { describe, expect, test } from 'vitest';
import { escapeText, firstStart, foldLine, icsReminder } from '../../src/habits/ics';
import { currentPlan, planEvent, planPrompt } from '../../src/habits/plans';
import { activeDaysMot07, latestSettings, weekRing, weeksBelowTarget } from '../../src/habits/ring';
import type { AppEvent, EventInput } from '../../src/store/events';
import { review, stamp } from './helpers/logs';
import { DAY, T0 } from './helpers/planner';

/** A session on day `d` (T0 is Monday 2 March 2026, 10:00 New York). */
function session(d: number, o: { due?: number; graded?: number; completed?: boolean; listening?: boolean; empty?: boolean } = {}): AppEvent[] {
  const ts = T0 + d * DAY;
  const start = stamp({ type: 'session_start', size: 'standard', dueCount: o.due ?? 0 }, ts);
  const own = (e: EventInput, k: number) => stamp({ ...e, session: start.id } as EventInput, ts + k * 1000);
  const out = [start];
  for (let i = 0; i < (o.graded ?? 0); i++) out.push(own(review([`lx.w${i}:audio_meaning`], 3), i + 1));
  if (o.listening) out.push(own({ type: 'step', activity: 'ep.x', kind: 'listening', strand: 'input', ms: 60_000, completed: true, context: 'review' }, 50));
  // A completed planned session did something: here one unit step, unless the session was empty.
  if (o.completed && !o.empty && !o.graded) out.push(own({ type: 'step', unit: 'L0-U01', n: 1, activity: 'a1', kind: 'words', strand: 'input', ms: 60_000, completed: true, context: 'unit' }, 40));
  out.push(own({ type: 'session_end', completed: o.completed ?? false, ms: 60_000, trials: o.graded ?? 0 }, 60));
  return out;
}

describe('the if-then plan', () => {
  test('saving moments is not a review of the if-then plan (MOT-11)', () => {
    const ifThen = stamp({ type: 'plan', ifThen: { cue: 'coffee', place: 'kitchen', action: 'one exercise' } }, T0);
    const moments = stamp({ type: 'plan', visions: [] }, T0 + 15 * DAY);
    expect(currentPlan([ifThen, moments]).lastDay).toBe(ifThen.day);
    expect(planPrompt([ifThen, ...session(0, { completed: true }), moments], T0 + 15 * DAY + 1000)).toBe('review_day14');
  });
});

describe('weekly ring and active days (MOT-06, MOT-07)', () => {
  test('a day is active for the planned session, 10 due reviews (all when fewer were due) or one listening step', () => {
    const evs = [
      ...session(0, { completed: true }),
      ...session(1, { due: 30, graded: 10 }),
      ...session(2, { due: 4, graded: 4 }),
      ...session(3, { due: 30, graded: 9 }),
      ...session(4, { listening: true }),
    ];
    const days = activeDaysMot07(evs);
    expect(days.length).toBe(4);
    expect(days).not.toContain(evs.find((e) => e.ts === T0 + 3 * DAY)?.day);
  });

  test('a completed session that had nothing in it earns no active day', () => {
    expect(activeDaysMot07(session(0, { completed: true, empty: true }))).toEqual([]);
    expect(activeDaysMot07(session(0, { completed: true }))).toHaveLength(1);
    expect(activeDaysMot07(session(0, { completed: true, graded: 2 }))).toHaveLength(1);
  });

  test('active days this week against the target; nothing resets after a missed week', () => {
    const evs = [...session(0, { completed: true }), ...session(2, { completed: true }), stamp({ type: 'settings', weeklyTarget: 3 }, T0 + 2 * DAY + 5)];
    const ring = weekRing(evs, T0 + 3 * DAY);
    expect(ring).toMatchObject({ week: '2026-03-02', active: 2, target: 3 });
    expect(ring.marks.map((m) => m.active)).toEqual([true, false, true, false, false, false, false]);
    expect(ring.marks.find((m) => m.today)?.day).toBe('2026-03-05');
    // Two weeks later, after a missed week: the new week starts at 0 and the old week still shows 2.
    expect(weekRing(evs, T0 + 15 * DAY).active).toBe(0);
    expect(weekRing(evs, T0 + 15 * DAY, -2).active).toBe(2);
    expect(weeksBelowTarget(evs, T0 + 15 * DAY, 2)).toEqual([true, true]);
  });

  test('settings: the latest of each kind, target clamped to 1 to 7, default 5', () => {
    expect(latestSettings([]).weeklyTarget).toBe(5);
    const evs = [stamp({ type: 'settings', weeklyTarget: 9, dailyMinutes: 20 }, T0), stamp({ type: 'settings', planDays: [1, 3], reminderTime: '07:30' }, T0 + 1)];
    expect(latestSettings(evs)).toEqual({ weeklyTarget: 7, dailyMinutes: 20, planDays: [1, 3], reminderTime: '07:30' });
  });
});

describe('plans (MOT-10, MOT-11)', () => {
  const ifThen = { cue: 'After I pour my coffee', place: 'at the kitchen table', action: 'I open the app for one exercise' };
  test('the if-then plan is asked for until all three slots are written', () => {
    expect(planPrompt([], T0)).toBe('write');
    const half = stamp({ type: 'plan', ifThen: { ...ifThen, place: ' ' } }, T0);
    expect(planPrompt([half], T0)).toBe('write');
    const full = stamp(planEvent({ ifThen, obstacle: { obstacle: 'late meetings', response: 'I do two minutes on the bus' } }), T0);
    expect(currentPlan([full]).ifThen?.cue).toBe(ifThen.cue);
    expect(planPrompt([...session(0, { completed: true }), full], T0 + DAY)).toBeNull();
  });

  test('review after day 14, and after 2 whole weeks below target; a new plan event ends the offer', () => {
    const full = stamp(planEvent({ ifThen }), T0);
    const base = [...session(0, { completed: true }), full];
    expect(planPrompt(base, T0 + 15 * DAY)).toBe('review_day14');
    const kept = [...base, stamp(planEvent({ ifThen }), T0 + 15 * DAY)];
    expect(planPrompt(kept, T0 + 15 * DAY + 1000)).toBeNull();
    // Weeks of 9 and 16 March below target 5; the plan was last kept on 17 March.
    expect(planPrompt(kept, T0 + 21 * DAY)).toBe('review_below');
  });
});

describe('.ics reminder (MOT-12, RFC 5545)', () => {
  const ics = icsReminder({
    days: [1, 3, 5], time: '07:30', now: T0, uid: 'abc', summary: 'Spanish practice',
    description: 'If after I pour my coffee, at the kitchen table; then I open the app, for one exercise.', minutes: 15,
  });
  const lines = ics.split('\r\n');

  test('CRLF lines, a weekly RRULE on the planned days and a VALARM at the planned time', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/\n/);
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    // 07:30 on Monday 2 March has passed at 10:00, so the first planned day is Wednesday 4 March.
    expect(lines).toContain('DTSTART:20260304T073000');
    expect(lines).toContain('BEGIN:VALARM');
    expect(lines).toContain('TRIGGER:PT0M');
    expect(lines).toContain('DURATION:PT15M');
    expect(ics).toContain('pour my coffee\\, at the kitchen table\\;');
  });

  test('lines fold at 75 octets without splitting a character; text escapes', () => {
    for (const l of lines) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    const long = foldLine(`DESCRIPTION:${'ñ'.repeat(60)}`);
    expect(long.split('\r\n ').join('')).toBe(`DESCRIPTION:${'ñ'.repeat(60)}`);
    expect(escapeText('a\\b;c,d\ne')).toBe('a\\\\b\\;c\\,d\\ne');
    expect(firstStart([1], '19:00', T0)).toBe('20260302T190000');
  });
});
