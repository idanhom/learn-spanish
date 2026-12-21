/**
 * Review load after skipping units (S46): SIM_PLACED=6,8,12 places that many units out before day 0, then runs one
 * standard session a day through the real planner at the default goal. SIM_DAILY overrides PLACEOUT_DAILY, so rates
 * can be compared in parallel processes. The baseline marks the same units done but brings none of their words back:
 * the difference is what the skipped words cost. Writes `artifacts/load-placed-<rate>.json`. Skipped unless SIM_PLACED
 * is set.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { describe, expect, test, vi } from 'vitest';
import { DAILY_MINUTES_DEFAULT, PLACEOUT_DAILY } from '../../src/config';
import type { Unit } from '../../src/content/types';
import { placeOutEvents, placedOutCards, unitProgress } from '../../src/planner';
import type { Step } from '../../src/store/events';
import { SimLearner } from './learner';

vi.mock('../../src/config', async (original) => {
  const config = await original<typeof import('../../src/config')>();
  return { ...config, PLACEOUT_DAILY: Number(process.env.SIM_DAILY ?? config.PLACEOUT_DAILY) };
});

const DAYS = Number(process.env.SIM_DAYS ?? 60);
const START = new Date(2026, 0, 5, 19).getTime();
const DAY = 86_400_000;

function loadUnits(): Unit[] {
  const course = JSON.parse(readFileSync('content/course.json', 'utf8')) as { stages: { units: string[] }[] };
  const files = new Set(readdirSync('content/units'));
  return course.stages.flatMap((s) => s.units).filter((id) => files.has(`${id}.json`))
    .map((id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit);
}

const round = (x: number) => Math.round(x * 10) / 10;

function run(units: Unit[], placed: number, words: boolean) {
  const fresh = new SimLearner(units, `placed-${placed}`);
  const at = START - 60_000;
  let i = 0;
  for (const u of units.slice(0, placed)) {
    for (const e of placeOutEvents(u)) if (words || e.type !== 'exposure') fresh.append(e, i++ === 0 ? at / 1000 : 0.001);
  }
  const days = Array.from({ length: DAYS }, (_, d) => fresh.day(START + d * DAY));
  const progress = unitProgress(units, fresh.events.filter((e): e is Step => e.type === 'step'));
  const open = units.slice(placed);
  const sessionsBy = (n: number) => days.slice(0, n).filter((d) => d.unit).length;
  const allDone = open.every((u) => progress.get(u.id)?.lastSessionDay !== undefined);
  return {
    placed, words, firstLessonDay: days.findIndex((d) => d.unit !== undefined), sessionsDay14: sessionsBy(14), sessionsDay30: sessionsBy(30),
    sessionsAll: sessionsBy(DAYS), sessionsOpen: open.reduce((s, u) => s + u.sessions.length, 0), allDone,
    daysHeld: days.filter((d) => d.held).length, reviewMinutesMean: round(days.reduce((s, d) => s + d.reviewMinutes, 0) / DAYS),
    reviewMinutesMax: round(Math.max(...days.map((d) => d.reviewMinutes))),
    skippedCardsLeft: words ? placedOutCards(units, fresh.events, START + DAYS * DAY).size : 0,
  };
}

describe.skipIf(!process.env.SIM_PLACED)('review load after skipping units (S46)', () => {
  test('the first lesson opens on day 0', () => {
    const units = loadUnits();
    const ns = (process.env.SIM_PLACED ?? '').split(',').map(Number);
    const rows = ns.flatMap((n) => [run(units, n, true), run(units, n, false)]);
    mkdirSync('artifacts', { recursive: true });
    writeFileSync(`artifacts/load-placed-${PLACEOUT_DAILY}.json`, `${JSON.stringify({ placeoutDaily: PLACEOUT_DAILY, dailyMinutes: DAILY_MINUTES_DEFAULT, days: DAYS, rows }, null, 1)}\n`);
    for (const r of rows) console.log(`rate ${PLACEOUT_DAILY} ${JSON.stringify(r)}`);
    expect(rows.filter((r) => r.words).every((r) => r.firstLessonDay === 0)).toBe(true);
  }, 600_000);
});
