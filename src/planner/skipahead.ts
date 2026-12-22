/**
 * The skip-ahead test (S45), pure: which question comes next, which units pass and where the learner starts. It has
 * no state of its own. `skipState` replays the walk over the answers in the log since the test's start event, so a
 * reload, a break and "My answer is right" need no special case.
 *
 * The walk: units in course order from the first unfinished one. The Pre-A1 units run as one block of core questions
 * when none of them is finished; it passes with SKIP_BLOCK_MISSES misses at most and no unit missed whole, else the
 * same answers count unit by unit. A unit asks its core, then its reserve only if the core left it open:
 * - L0: 2 core and 2 reserve, 1 miss allowed (2 of 2, or 3 of 4);
 * - later: 4 core and 3 reserve, 2 misses allowed (4 of 4, or 5 of 7), and one typed answer right.
 * The first unit that does not pass ends the test. No unit starts after SKIP_LIMIT_MINUTES of answering.
 */
import { FORECAST_FEEDBACK_SECONDS, SKIP_ANSWER_MAX_MS, SKIP_BLOCK_MISSES, SKIP_LIMIT_MINUTES, SKIP_OPEN_DAYS } from '../config';
import type { Item, Unit } from '../content/types';
import { isCorrect } from '../scheduler/grades';
import { isLessonStep, sortEvents, type AppEvent, type EventInput, type Rating, type Step } from '../store/events';
import { placeOutEvents } from './placeout';
import { unitProgress } from './progress';

const START = 'skip.start';
const END = 'skip.end';
const DECLINED = 'skip.declined';

/** Markers of the test: steps that are never "completed", so nothing else in the app counts them. */
const marker = (activity: string): EventInput => ({
  type: 'step', activity, kind: 'skip', strand: 'language', ms: 0, completed: false, context: 'placeout',
});
export const skipStartEvent = (): EventInput => marker(START);
export const skipDeclineEvent = (): EventInput => marker(DECLINED);
/** The learner accepted a start: these units are skipped and the test is over. None: the course stays as it is. */
export const skipAcceptEvents = (units: readonly Unit[]): EventInput[] => [...units.flatMap(placeOutEvents), marker(END)];

export interface SkipQuestion {
  unit: Unit;
  item: Item;
  /** Asked as part of the Pre-A1 block */
  block: boolean;
}

export interface SkipState {
  /** Units the test covers, in course order */
  tested: Unit[];
  passed: Unit[];
  next: SkipQuestion | null;
  /** Set once there is no next question */
  stop?: 'failed' | 'time' | 'end';
  /** Where the learner starts by what is known so far; null when every built unit is passed */
  start: Unit | null;
  answered: number;
  elapsedMs: number;
}

const isTyped = (i: Item): boolean => i.type === 'cloze' || i.type === 'produce';
const isL0 = (u: Unit): boolean => u.id.startsWith('L0-');

function lastMarker(events: readonly AppEvent[], ...activities: string[]): Step | undefined {
  return sortEvents(events).filter((e): e is Step => e.type === 'step' && activities.includes(e.activity)).pop();
}

const steps = (events: readonly AppEvent[]) => events.filter((e): e is Step => e.type === 'step');

function unfinished(units: readonly Unit[], events: readonly AppEvent[]): Unit[] {
  const progress = unitProgress(units, steps(events));
  return units.filter((u) => progress.get(u.id)?.lastSessionDay === undefined);
}

interface Answer {
  ok: boolean;
  ms: number;
}

/** First answers of the current test, by item. */
function answers(events: readonly AppEvent[], since: Step | undefined): Map<string, Answer> {
  const out = new Map<string, Answer>();
  if (!since) return out;
  const over = new Map<string, Rating>();
  for (const e of events) if (e.type === 'override') over.set(e.review, e.rating);
  for (const e of sortEvents(events)) {
    if (e.type !== 'review' || e.context !== 'placeout' || e.ts < since.ts || out.has(e.item)) continue;
    out.set(e.item, {
      ok: e.attempts === 1 && isCorrect(over.get(e.id) ?? e.rating),
      ms: Math.min(e.ms, SKIP_ANSWER_MAX_MS) + FORECAST_FEEDBACK_SECONDS * 1000,
    });
  }
  return out;
}

export function skipState(units: readonly Unit[], events: readonly AppEvent[]): SkipState {
  const open = unfinished(units, events);
  const gap = open.findIndex((u) => !u.check.skip);
  const tested = gap < 0 ? open : open.slice(0, gap);
  const given = answers(events, lastMarker(events, START));
  const passed: Unit[] = [];
  const counted = new Set<string>();
  let elapsedMs = 0;
  /** An answer in the order the walk asks for it; its time counts once. */
  const take = (item: Item): boolean | undefined => {
    const a = given.get(item.id);
    if (a && !counted.has(item.id)) {
      counted.add(item.id);
      elapsedMs += a.ms;
    }
    return a?.ok;
  };
  const items = (u: Unit, ids: readonly string[]): Item[] => ids.flatMap((id) => u.check.items.filter((i) => i.id === id));
  const result = (next: SkipQuestion | null, stop?: SkipState['stop']): SkipState => ({
    tested, passed, next, start: open[passed.length] ?? null, answered: counted.size, elapsedMs, ...(stop ? { stop } : {}),
  });

  const l0 = tested.filter(isL0);
  if (l0.length > 1 && l0.length === units.filter(isL0).length) {
    let misses = 0;
    let whole = false;
    block: for (const unit of l0) {
      let own = 0;
      const core = items(unit, unit.check.skip?.core ?? []);
      for (const item of core) {
        const ok = take(item);
        if (ok === undefined) return result({ unit, item, block: true });
        if (!ok) {
          misses += 1;
          own += 1;
        }
        whole ||= own === core.length;
        if (whole || misses > SKIP_BLOCK_MISSES) break block;
      }
    }
    if (!whole && misses <= SKIP_BLOCK_MISSES) passed.push(...l0);
  }

  for (const unit of tested.slice(passed.length)) {
    const core = items(unit, unit.check.skip?.core ?? []);
    const all = [...core, ...items(unit, unit.check.skip?.reserve ?? [])];
    const allowed = isL0(unit) ? 1 : 2;
    const late = elapsedMs >= SKIP_LIMIT_MINUTES * 60_000;
    let misses = 0;
    let typed = isL0(unit);
    for (const [i, item] of all.entries()) {
      if (i === core.length && misses === 0) break; // the core settled it
      const ok = take(item);
      if (ok === undefined) return late && i === 0 ? result(null, 'time') : result({ unit, item, block: false });
      if (!ok) misses += 1;
      else if (isTyped(item)) typed = true;
      if (misses > allowed) return result(null, 'failed');
      // Enough right whatever the rest brings.
      if (typed && i + 1 - misses >= all.length - allowed) break;
    }
    if (!typed) return result(null, 'failed');
    passed.push(unit);
  }
  return result(null, 'end');
}

/** A test was started and can go on: not ended, not old, and no lesson taken since. */
export function skipOpen(units: readonly Unit[], events: readonly AppEvent[], now: number): boolean {
  const last = lastMarker(events, START, END, DECLINED);
  if (!last || last.activity !== START || now - last.ts > SKIP_OPEN_DAYS * 86_400_000) return false;
  if (events.some((e) => (isLessonStep(e) || (e.type === 'step' && e.completed && e.context === 'placeout')) && e.ts > last.ts)) return false;
  return skipState(units, events).tested.length > 0;
}

/** Today offers the test until it was finished or declined; Path keeps a link to it. */
export function skipOffered(units: readonly Unit[], events: readonly AppEvent[], now: number): boolean {
  if (skipOpen(units, events, now)) return true;
  if (lastMarker(events, END, DECLINED)) return false;
  return skipAvailable(units, events);
}

/** There is an unfinished unit with test questions. */
export function skipAvailable(units: readonly Unit[], events: readonly AppEvent[]): boolean {
  return unfinished(units, events)[0]?.check.skip !== undefined;
}
