/**
 * The session summary and the weekly log (MOT-20): every session ends with what the learner did and any new can-do
 * progress, and each summary goes into a local weekly log the learner can browse (derived from the event log, so
 * nothing extra is stored). Time per strand (ASM-15) sits on its own view, apart from the skill measures (APP-19
 * yields to APP-02): minutes in the app and self-reported minutes (outside input, missions, conversations) apart.
 */
import { addDays } from '../core/day';
import type { Unit } from '../content/types';
import { activeDaysMot07, latestSettings } from '../habits/ring';
import { weekStart } from '../planner/welcome';
import { STRANDS } from '../planner/strands';
import { isCorrect } from '../scheduler/grades';
import type { AppEvent, Conversation, InputLog, Mission, Strand } from '../store/events';
import { candoChanges, candoViews, type CandoView } from './candos';

export interface SessionSummary {
  session: string;
  day: string;
  ts: number;
  size: string;
  minutes: number;
  completed: boolean;
  /** Graded reviews */
  reviews: number;
  firstTry: number;
  /** Graded reviews of earlier material (scheduled reviews, quick recall, extra practice), not the lesson's own */
  earlier: number;
  earlierFirst: number;
  /** Items met for the first time (introductions) */
  newItems: number;
  steps: { kind: string; activity: string; unit?: string }[];
  spoken: number;
  candos: CandoView[];
}

const EARLIER = new Set<string>(['review', 'echo', 'extra']);

/** `withCandos` false skips the can-do comparison (the weekly log lists can-dos per week instead). */
export function sessionSummary(units: readonly Unit[], events: readonly AppEvent[], session: string, withCandos = true): SessionSummary | null {
  const start = events.find((e) => e.id === session && e.type === 'session_start');
  if (!start || start.type !== 'session_start') return null;
  const own = events.filter((e) => e.session === session);
  const end = own.find((e) => e.type === 'session_end');
  const over = new Map<string, number>();
  for (const e of events) if (e.type === 'override') over.set(e.review, e.rating);
  let reviews = 0;
  let firstTry = 0;
  let earlier = 0;
  let earlierFirst = 0;
  const intro = new Set<string>();
  const steps: SessionSummary['steps'] = [];
  let spoken = 0;
  for (const e of own) {
    if (e.type === 'review' && e.cards.length) {
      const first = e.attempts === 1 && isCorrect((over.get(e.id) ?? e.rating) as 1 | 2 | 3 | 4);
      reviews += 1;
      if (first) firstTry += 1;
      if (EARLIER.has(e.context)) {
        earlier += 1;
        if (first) earlierFirst += 1;
      }
    } else if (e.type === 'exposure' && e.source === 'intro') e.items.forEach((i) => intro.add(i));
    else if (e.type === 'step' && e.completed) steps.push({ kind: e.kind, activity: e.activity, ...(e.unit ? { unit: e.unit } : {}) });
    else if (e.type === 'production' && e.mode === 'spoken') spoken += 1;
  }
  const last = own.length ? Math.max(...own.map((e) => e.ts)) : start.ts;
  const candos = withCandos ? candoChanges(units, events.filter((e) => e.ts < start.ts), events.filter((e) => e.ts <= last)) : [];
  return {
    session, day: start.day, ts: start.ts, size: start.size, completed: end?.type === 'session_end' && end.completed,
    minutes: Math.round(((end?.type === 'session_end' ? end.ms : last - start.ts) / 60_000) * 10) / 10,
    reviews, firstTry, earlier, earlierFirst, newItems: intro.size, steps, spoken, candos,
  };
}

export interface WeekLog {
  /** Monday */
  week: string;
  activeDays: number;
  target: number;
  sessions: SessionSummary[];
  minutes: number;
  candos: { view: CandoView; kind: 'first_success' | 'achieved' }[];
  missions: Mission[];
  conversations: Conversation[];
  inputs: InputLog[];
}

export function weeklyLog(units: readonly Unit[], events: readonly AppEvent[]): WeekLog[] {
  const weeks = new Map<string, WeekLog>();
  const target = latestSettings(events).weeklyTarget;
  const get = (day: string) => {
    const w = weekStart(day);
    let log = weeks.get(w);
    if (!log) {
      log = { week: w, activeDays: 0, target, sessions: [], minutes: 0, candos: [], missions: [], conversations: [], inputs: [] };
      weeks.set(w, log);
    }
    return log;
  };
  for (const d of activeDaysMot07(events)) get(d).activeDays += 1;
  for (const e of events) {
    if (e.type === 'session_start') {
      const s = sessionSummary(units, events, e.id, false);
      if (s) {
        const w = get(e.day);
        w.sessions.push(s);
        w.minutes += s.minutes;
      }
    } else if (e.type === 'mission') get(e.day).missions.push(e);
    else if (e.type === 'conversation') get(e.day).conversations.push(e);
    else if (e.type === 'input_log') get(e.day).inputs.push(e);
  }
  for (const v of candoViews(units, events)) {
    if (v.firstDay) get(v.firstDay).candos.push({ view: v, kind: 'first_success' });
    if (v.achievedDay) get(v.achievedDay).candos.push({ view: v, kind: 'achieved' });
  }
  for (const w of weeks.values()) w.minutes = Math.round(w.minutes);
  return [...weeks.values()].sort((a, b) => b.week.localeCompare(a.week));
}

export interface StrandTime {
  strand: Strand;
  appMinutes: number;
  selfMinutes: number;
}

export function strandTime(events: readonly AppEvent[]): StrandTime[] {
  const m = new Map<Strand, StrandTime>(STRANDS.map((s) => [s, { strand: s, appMinutes: 0, selfMinutes: 0 }]));
  for (const e of events) {
    if (e.type === 'step' && e.completed) (m.get(e.strand) as StrandTime).appMinutes += e.ms / 60_000;
    else if (e.type === 'input_log') (m.get('input') as StrandTime).selfMinutes += e.minutes;
    else if (e.type === 'mission' || e.type === 'conversation') (m.get('output') as StrandTime).selfMinutes += e.minutes;
  }
  return [...m.values()].map((s) => ({ ...s, appMinutes: Math.round(s.appMinutes), selfMinutes: Math.round(s.selfMinutes) }));
}

/** The 7 days of a week, Monday first. */
export const weekDays = (week: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(week, i));
