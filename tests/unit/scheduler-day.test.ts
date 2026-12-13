import { describe, expect, test } from 'vitest';
import { addDays, daysBetween, isDueToday, nextDayStart, schedulingDay } from '../../src/core/day';
import { gradeCard, newCard, scheduler, State, type Card } from '../../src/scheduler/fsrs';
import { EASY, GOOD, HARD } from '../../src/scheduler/grades';

const local = (y: number, mo: number, d: number, h: number, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();

describe('scheduling day (MEM-24)', () => {
  test('the tests run in a zone with DST', () => {
    expect(new Date(2026, 0, 15).getTimezoneOffset()).not.toBe(new Date(2026, 6, 15).getTimezoneOffset());
  });

  test('the day starts at 04:00 local time', () => {
    expect(schedulingDay(local(2026, 12, 13, 3, 59))).toBe('2026-12-12');
    expect(schedulingDay(local(2026, 12, 13, 4, 0))).toBe('2026-12-13');
    expect(schedulingDay(local(2026, 12, 13, 23, 59))).toBe('2026-12-13');
    expect(schedulingDay(local(2027, 1, 1, 2))).toBe('2026-12-31');
  });

  test('the boundary stays at 04:00 on DST change days', () => {
    // Spring forward (2026-03-08 02:00 to 03:00) and fall back (2026-11-01 02:00 to 01:00) in New York.
    expect(schedulingDay(local(2026, 3, 8, 4, 30))).toBe('2026-03-08');
    expect(schedulingDay(local(2026, 3, 8, 3, 30))).toBe('2026-03-07');
    expect(schedulingDay(local(2026, 11, 1, 3, 30))).toBe('2026-10-31');
    expect(schedulingDay(local(2026, 11, 1, 4, 0))).toBe('2026-11-01');
    expect(new Date(nextDayStart(local(2026, 3, 7, 20))).getHours()).toBe(4);
    expect(new Date(nextDayStart(local(2026, 10, 31, 20))).getHours()).toBe(4);
    expect(nextDayStart(local(2026, 10, 31, 20)) - local(2026, 10, 31, 4)).toBe(25 * 3_600_000);
  });

  test('due today means before the next 04:00', () => {
    const now = local(2026, 12, 13, 22);
    expect(isDueToday(local(2026, 12, 14, 3, 59), now)).toBe(true);
    expect(isDueToday(local(2026, 12, 14, 4, 0), now)).toBe(false);
  });

  test('day arithmetic', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-08', -1)).toBe('2026-03-07');
    expect(daysBetween('2026-10-31', '2026-11-02')).toBe(2);
  });
});

function graduate(start: number, ratings: (2 | 3 | 4)[]): { card: Card; at: number } {
  let card = newCard(start);
  let at = start;
  for (const r of ratings) {
    card = gradeCard(card, at, r, 0.9);
    if (card.state === State.Review) return { card, at };
    at = card.due.getTime();
  }
  return { card, at };
}

describe('first review after the learning steps is on a later scheduling day (MEM-24)', () => {
  const paths: (2 | 3 | 4)[][] = [[GOOD, GOOD], [EASY], [HARD, GOOD, GOOD], [GOOD, HARD, GOOD, GOOD], [HARD, HARD, GOOD, GOOD]];
  const starts = [
    local(2026, 6, 10, 9), local(2026, 6, 10, 23, 50), local(2026, 6, 11, 3, 50), local(2026, 6, 11, 4, 5),
    // Around spring forward and fall back.
    local(2026, 3, 7, 4, 30), local(2026, 3, 7, 23, 55), local(2026, 3, 8, 1, 30), local(2026, 3, 8, 3, 55),
    local(2026, 10, 31, 4, 30), local(2026, 10, 31, 23, 55), local(2026, 11, 1, 0, 30), local(2026, 11, 1, 3, 55),
  ];
  test.each(starts.flatMap((s) => paths.map((p) => [new Date(s).toString(), s, p] as const)))('%s %j', (_l, s, p) => {
    const { card, at } = graduate(s, [...p]);
    expect(card.state).toBe(State.Review);
    expect(schedulingDay(card.due.getTime()) > schedulingDay(at)).toBe(true);
  });

  test('a one-day interval across fall back moves to the next 04:00', () => {
    // 24 hours after 04:30 EDT on Oct 31 is 03:30 EST on Nov 1, still the scheduling day Oct 31.
    const at = local(2026, 10, 31, 4, 30);
    const raw = scheduler(0.9).next(newCard(at), new Date(at), EASY).card;
    const guarded = gradeCard(newCard(at), at, EASY, 0.9);
    if (schedulingDay(raw.due.getTime()) <= schedulingDay(at)) {
      expect(guarded.due.getTime()).toBe(nextDayStart(at));
    } else {
      expect(guarded.due).toEqual(raw.due);
    }
    expect(schedulingDay(guarded.due.getTime()) > schedulingDay(at)).toBe(true);
  });
});
