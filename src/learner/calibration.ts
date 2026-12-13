/**
 * Calibration (VOC-25): predicted against actual recall over the last 7 scheduling days, shown at least once a
 * week. Predicted is the mean retrievability recorded on graded reviews (`r`, set by the trial loop from the
 * scheduler at review time); actual is the share of those reviews answered correctly (Hard or better, overrides
 * included). Reviews without `r` are left out.
 */
import { CALIBRATION_DAYS } from '../config';
import { addDays, schedulingDay } from '../core/day';
import { isCorrect } from '../scheduler/grades';
import type { AppEvent, Rating } from '../store/events';

export interface Calibration {
  from: string;
  to: string;
  n: number;
  /** 0 to 1, null with no review */
  predicted: number | null;
  actual: number | null;
}

export function calibration(events: readonly AppEvent[], now: number, days: number = CALIBRATION_DAYS): Calibration {
  const to = schedulingDay(now);
  const from = addDays(to, -(days - 1));
  const over = new Map<string, Rating>();
  for (const e of events) if (e.type === 'override') over.set(e.review, e.rating);
  let n = 0;
  let pred = 0;
  let ok = 0;
  for (const e of events) {
    if (e.type !== 'review' || e.r === undefined || !e.cards.length || e.day < from || e.day > to) continue;
    n += 1;
    pred += e.r;
    if (isCorrect(over.get(e.id) ?? e.rating)) ok += 1;
  }
  return { from, to, n, predicted: n ? pred / n : null, actual: n ? ok / n : null };
}
