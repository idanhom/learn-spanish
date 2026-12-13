/**
 * The four strands (SLA-01 as changed by S18, MTH-27). Minutes per strand over all time: steps by their strand,
 * logged outside input as input, missions and human conversations as output (SLA-23, S18). Each strand aims at 15
 * to 35% and the language-focused share may reach 40% (S18). When one strand has been the only activity for the
 * last 7 days, the home screen proposes the missing strands (MTH-27).
 */
import { LANGUAGE_MAX, STRAND_MAX, STRAND_MIN, STRAND_ONLY_DAYS } from '../config';
import { addDays, daysBetween, schedulingDay } from '../core/day';
import type { AppEvent, Strand } from '../store/events';

export const STRANDS: readonly Strand[] = ['input', 'output', 'language', 'fluency'];

export interface StrandBalance {
  minutes: Record<Strand, number>;
  share: Record<Strand, number>;
  /** Strands below 15% */
  under: Strand[];
  /** Strands above their cap (35%, language 40%) */
  over: Strand[];
}

const zero = (): Record<Strand, number> => ({ input: 0, output: 0, language: 0, fluency: 0 });

function strandMinutes(e: AppEvent): [Strand, number] | null {
  if (e.type === 'step' && e.completed) return [e.strand, e.ms / 60_000];
  if (e.type === 'input_log') return ['input', e.minutes];
  if (e.type === 'mission' || e.type === 'conversation') return ['output', e.minutes];
  return null;
}

export function strandBalance(events: readonly AppEvent[]): StrandBalance {
  const minutes = zero();
  for (const e of events) {
    const m = strandMinutes(e);
    if (m) minutes[m[0]] += m[1];
  }
  const total = STRANDS.reduce((s, k) => s + minutes[k], 0);
  const share = zero();
  for (const k of STRANDS) share[k] = total ? minutes[k] / total : 0;
  const under = total ? STRANDS.filter((k) => share[k] < STRAND_MIN) : [];
  const over = STRANDS.filter((k) => share[k] > (k === 'language' ? LANGUAGE_MAX : STRAND_MAX));
  return { minutes, share, under, over };
}

/**
 * MTH-27: the strands to propose when every activity of the last 7 scheduling days was one strand and the learner
 * started at least 7 days ago; empty otherwise.
 */
export function missingStrands(events: readonly AppEvent[], now: number): Strand[] {
  const today = schedulingDay(now);
  const from = addDays(today, -(STRAND_ONLY_DAYS - 1));
  const seen = new Set<Strand>();
  let first: string | undefined;
  for (const e of events) {
    const m = strandMinutes(e);
    if (!m) continue;
    if (first === undefined || e.day < first) first = e.day;
    if (e.day >= from && e.day <= today) seen.add(m[0]);
  }
  if (first === undefined || daysBetween(first, today) < STRAND_ONLY_DAYS - 1 || seen.size !== 1) return [];
  return STRANDS.filter((s) => !seen.has(s));
}
