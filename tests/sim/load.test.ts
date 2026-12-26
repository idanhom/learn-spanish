/**
 * Review-load simulation for S17 (`npm run simulate:load`): 90 synthetic days over the real v1 units, one standard
 * session a day through the real planner, at the default daily goal (S25) and, for comparison, a 15-minute short
 * day and a 30-minute one. Writes `artifacts/load-simulation.json` with every day, a summary and a verdict on whether
 * the 40% review budget fits a day at the default goal. Skipped unless SIM is set.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { checkCourse } from '../../src/content/loader';
import type { Unit } from '../../src/content/types';
import { DAILY_MINUTES_DEFAULT, REVIEW_BUDGET_SHARE } from '../../src/config';
import { unitProgress } from '../../src/planner';
import type { Step } from '../../src/store/events';
import { SECONDS_PER_TRIAL, SimLearner, type DayReport } from './learner';

const DAYS = 90;
const START = new Date(2026, 0, 5, 19).getTime();

function loadUnits(): Unit[] {
  const course = checkCourse(JSON.parse(readFileSync('content/course.json', 'utf8')));
  const files = new Set(readdirSync('content/units'));
  // The first 11 units are the v1 slice the recorded run and S25 rest on; SIM_UNITS widens it.
  return course.stages.flatMap((s) => s.units).filter((id) => files.has(`${id}.json`)).slice(0, Number(process.env.SIM_UNITS ?? 11))
    .map((id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit);

}

const round = (x: number) => Math.round(x * 100) / 100;
const stats = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / Math.max(1, s.length);
  return { mean: round(mean), p90: round(s[Math.floor(s.length * 0.9)] ?? 0), max: round(s[s.length - 1] ?? 0) };
};

/**
 * `dailyMinutes` sets the goal in a `settings` event; `judgeAt` is the goal the day is judged against (the
 * ungated run sets a huge goal so nothing is ever held, and is judged against the default goal).
 */
function scenario(units: Unit[], dailyMinutes: number, judgeAt = dailyMinutes) {
  const sim = new SimLearner(units, `load-${dailyMinutes}`);
  sim.append({ type: 'settings', dailyMinutes });
  const days: DayReport[] = [];
  for (let d = 0; d < DAYS; d++) days.push(sim.day(START + d * 86_400_000));
  const progress = unitProgress(units, sim.events.filter((e): e is Step => e.type === 'step'));
  const limit = REVIEW_BUDGET_SHARE * judgeAt;
  const unitDays = days.filter((d) => d.unit);
  const summary = {
    dailyMinutes: judgeAt, limitMinutes: limit, gated: judgeAt === dailyMinutes,
    spacerTrials: days.reduce((s, d) => s + d.spacers, 0),
    retryTrials: days.reduce((s, d) => s + d.retries, 0),
    unitDayTotalMinutes: stats(unitDays.map((d) => d.totalMinutes)),
    sessionsCompleted: [...progress.values()].reduce((s, p) => s + p.completed.size, 0),
    sessionsInCourse: units.reduce((s, u) => s + u.sessions.length, 0),
    unitsCompleted: [...progress.values()].filter((p) => p.lastSessionDay !== undefined).length,
    checksRun: [...progress.values()].filter((p) => p.checkDay !== undefined).length,
    daysWithUnitSession: unitDays.length,
    daysHeldBudget: days.filter((d) => d.held === 'budget').length,
    daysHeldAccuracy: days.filter((d) => d.held === 'accuracy').length,
    daysReleasedOversized: days.filter((d) => d.oversized && d.unit).length,
    reviewMinutes: stats(days.map((d) => d.reviewMinutes)),
    reviewTrials: stats(days.map((d) => d.reviewTrials)),
    shareDaysReviewsWithinBudget: round(days.filter((d) => d.reviewMinutes <= limit + 1e-9).length / days.length),
    unitSessionMinutes: stats(unitDays.map((d) => d.unitMinutes)),
    totalMinutes: stats(days.map((d) => d.totalMinutes)),
    shareDaysWithinGoal: round(days.filter((d) => d.totalMinutes <= judgeAt + 1e-9).length / days.length),
    lastUnitSessionDay: unitDays[unitDays.length - 1]?.day ?? null,
  };
  return { summary, days: days.map((d) => ({ ...d, reviewMinutes: round(d.reviewMinutes), totalMinutes: round(d.totalMinutes), forecastPeakMinutes: d.forecastPeakMinutes === null ? null : round(d.forecastPeakMinutes) })) };
}

describe.skipIf(!process.env.SIM)('S17 review-load simulation', () => {
  test('90 days over the v1 units', () => {
    const units = loadUnits();
    // 11 is the recorded run S25 rests on; SIM_UNITS asks for a wider one, which must load exactly that many units.
    expect(units.length).toBe(Number(process.env.SIM_UNITS ?? 11));
    const D = DAILY_MINUTES_DEFAULT;
    const atDefault = scenario(units, D);
    const at15 = scenario(units, 15);
    const at30 = scenario(units, 30);
    const open = scenario(units, 10_000, D);
    const s = atDefault.summary;
    const o = open.summary;
    const pct = (x: number) => Math.round(x * 100);
    const reviewsFit = s.shareDaysReviewsWithinBudget >= 0.9;
    const dayFits = s.shareDaysWithinGoal >= 0.9;
    const compare = (label: string, c: typeof s) =>
      `${label}: reviews within budget on ${pct(c.shareDaysReviewsWithinBudget)}% of days, days within goal ${pct(c.shareDaysWithinGoal)}%, ${c.sessionsCompleted} sessions and ${c.unitsCompleted} units done.`;
    const verdict = {
      defaultMinutes: D,
      budgetFitsDefaultDay: reviewsFit && dayFits,
      reviewsWithinBudget: reviewsFit,
      dayWithinGoal: dayFits,
      text: [
        `At the ${D}-minute default goal the 40% budget (${s.limitMinutes} min) held reviews within budget on ${pct(s.shareDaysReviewsWithinBudget)}% of days`,
        `(mean ${s.reviewMinutes.mean}, p90 ${s.reviewMinutes.p90}, max ${s.reviewMinutes.max} min), held new material on ${s.daysHeldBudget} days for the budget and ${s.daysHeldAccuracy} for accuracy,`,
        `and released ${s.daysReleasedOversized} sessions only through the oversized rule.`,
        `A unit session alone plans ${s.unitSessionMinutes.mean} min on average (max ${s.unitSessionMinutes.max}), so a day with one took ${s.unitDayTotalMinutes.mean} min on average;`,
        `all days averaged ${s.totalMinutes.mean} min and stayed within ${D} minutes on ${pct(s.shareDaysWithinGoal)}% of days.`,
        `${s.sessionsCompleted} of ${s.sessionsInCourse} sessions and ${s.unitsCompleted} of ${units.length} units were done by day ${DAYS}.`,
        reviewsFit && dayFits
          ? `Verdict: the 40% budget fits a ${D}-minute day.`
          : `Verdict: the 40% budget does not hold every day to ${D} minutes; days with a unit session run over the goal.`,
        compare('Short day, 15 minutes', at15.summary),
        compare('At 30 minutes', at30.summary),
        `Ungated (every open session released): reviews averaged ${o.reviewMinutes.mean} min (p90 ${o.reviewMinutes.p90}), within ${o.limitMinutes} min on ${pct(o.shareDaysReviewsWithinBudget)}% of days,`,
        `${o.sessionsCompleted} sessions and ${o.unitsCompleted} units done, days averaged ${o.totalMinutes.mean} min.`,
      ].join(' '),
    };
    const report = {
      generated: new Date().toISOString(),
      assumptions: {
        days: DAYS, sessionsPerDay: 1, secondsPerReviewTrial: SECONDS_PER_TRIAL, retention: 0.9, reviewBudgetShare: REVIEW_BUDGET_SHARE,
        answers: 'cards correct with probability = retrievability; recognition 0.95, typed meaning 0.85, form 0.8, items 0.85; correct Good, wrong Again',
        unitSteps: process.env.SIM_WORDS_BY_TRIALS ? 'authored activity minutes, but a words step lasts at least its answers at 14 s each; re-encounters 1 to 3 min; checks 5 min plus items' : 'authored activity minutes; re-encounters 1 to 3 min; checks 5 min plus items',
      },
      verdict, scenarios: { [`goal${D}`]: atDefault, goal15: at15, goal30: at30, ungated: open },
    };
    mkdirSync('artifacts', { recursive: true });
    // A wider run never overwrites the recorded 11-unit file.
    const wide = process.env.SIM_UNITS && process.env.SIM_UNITS !== '11' ? `-${process.env.SIM_UNITS}units` : '';
    writeFileSync(`artifacts/load-simulation${process.env.SIM_WORDS_BY_TRIALS ? '-by-trials' : ''}${wide}.json`, `${JSON.stringify(report, null, 1)}\n`);
    console.log(verdict.text);
    expect(atDefault.days).toHaveLength(DAYS);
    // A learner that gets nowhere measures nothing: after scenes arrived this ran for weeks with 0 sessions done.
    expect(s.sessionsCompleted).toBeGreaterThan(10);
    expect(o.sessionsCompleted).toBeGreaterThanOrEqual(s.sessionsCompleted);
  }, 600_000);
});
