import { DAY_START_HOUR } from '../config';

/**
 * Scheduling day (MEM-24): the local calendar date of a moment, where the day starts at 04:00 local time.
 * Computed from local wall-clock fields, not by subtracting 4 hours of absolute time, so the boundary stays
 * at 04:00 on the days a DST change adds or removes an hour.
 */

const pad = (n: number) => String(n).padStart(2, '0');

function ymd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The scheduling day of `ts` as `YYYY-MM-DD`. */
export function schedulingDay(ts: number): string {
  const d = new Date(ts);
  if (d.getHours() >= DAY_START_HOUR) return ymd(d);
  // Noon of the previous calendar date: always exists, whatever the DST rules.
  return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 12));
}

/** Epoch ms of the 04:00 local that starts the scheduling day `day` (`YYYY-MM-DD`). */
export function dayStartOf(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, DAY_START_HOUR).getTime();
}

/** Epoch ms of the first 04:00 local strictly after `ts`: the end of the scheduling day holding `ts`. */
export function nextDayStart(ts: number): number {
  return dayStartOf(addDays(schedulingDay(ts), 1));
}

/** A card is due today when its due time is before the next 04:00 (MEM-24). */
export function isDueToday(due: number, now: number): boolean {
  return due < nextDayStart(now);
}

/** `day` moved by `n` calendar days. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return ymd(new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + n, 12));
}

/** Whole scheduling days from `a` to `b` (positive when `b` is later). */
export function daysBetween(a: string, b: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}
