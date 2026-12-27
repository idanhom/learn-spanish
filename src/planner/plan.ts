/**
 * `plan(input)`: one session of steps by size (app-architecture "Planner").
 * - minimum: up to 10 due reviews, lowest retrievability first; with none due, one scene of the latest episode (MOT-07).
 * - short: due reviews only, about 5 minutes (MEM-28).
 * - standard: echo, due reviews up to the cap, delayed checks, then at most 3 re-encounters (S36), an open unit check, the next unit
 *   session if released (S17, MEM-23), close. The first 3 sessions skip the review block (APP-14), unless a unit was skipped (S46).
 * - welcome: at most 5 minutes, 3 warm-ups first, no overdue count, one neutral line (MOT-08).
 * - extra: at most 10 trials, nothing reviewed in the last 60 minutes, no lesson replays (MEM-27, MOT-28).
 */
import {
  EXTRA_EXCLUDE_MINUTES, EXTRA_MAX_TRIALS, MINIMUM_SESSION_REVIEWS, SHORT_SESSION_MINUTES,
  WELCOME_MINUTES,
} from '../config';
import { hashString } from '../core/rng';
import type { Unit } from '../content/types';
import { RECOGNITION_DIRECTIONS, directionsFor, errorCardId } from '../scheduler/cards';
import { releaseDecision } from './budget';
import { carrierCards, recentCarriers } from './carriers';
import { cardTrials, planContext, separateConfusions, type PlanContext } from './context';
import { familyOfCard } from './history';
import { newLexemes } from './intro';
import { checksOpen, lessonScene, nextSession } from './progress';
import { capProbes, capReencounters, probeTrials, probesDue, reencounterStep, reencountersDue } from './reencounter';
import { lastSessionOf, unitSessionSteps } from './steps';
import { missingStrands } from './strands';
import type { DueCard } from './trials';
import type { PlanInput, Session, SessionStep } from './types';
import { freshStartOffer, isWelcomeBack, welcomeOrder } from './welcome';

/** New cards a unit session adds: the recognition cards of its new lexemes and its grammar cards (feedback 99 d). */
export function newCardCount(unit: Unit, n: number): number {
  const lexemes = newLexemes(unit, n).reduce((s, lx) => s + directionsFor(lx).filter((d) => RECOGNITION_DIRECTIONS.includes(d)).length, 0);
  return lexemes + unit.grammar.filter((g) => g.session === n).length;
}

const onePerFamily = (due: readonly DueCard[]) => due.filter((d, i, a) => a.findIndex((x) => familyOfCard(x.id) === familyOfCard(d.id)) === i);

/** One scene of the latest episode the learner played (minimum session with nothing due). */
function listeningStep(ctx: PlanContext): SessionStep | null {
  const played = ctx.h.playedSteps.filter((s) => s.kind === 'episode' && s.unit).map((s) => s.unit as string);
  const unit = [...ctx.units].reverse().find((u) => played.includes(u.id));
  if (!unit || !unit.episode.scenes.length) return null;
  const scene = unit.episode.scenes[hashString(ctx.today) % unit.episode.scenes.length];
  return scene ? { type: 'listening', unit: unit.id, episode: unit.episode.id, scene } : null;
}

function extraSteps(ctx: PlanContext): SessionStep[] {
  const cutoff = ctx.now - EXTRA_EXCLUDE_MINUTES * 60_000;
  const recent = (d: DueCard) => (ctx.h.lastReviewed.get(familyOfCard(d.id)) ?? -Infinity) > cutoff;
  const pool = [...ctx.cards.values()].filter((d) => ctx.unlocks.isUnlocked(d.id) && !recent(d)).sort((a, b) => a.r - b.r);
  const picked = onePerFamily(pool).slice(0, EXTRA_MAX_TRIALS);
  return picked.length ? [{ type: 'review', trials: cardTrials(picked, ctx, 'extra') }] : [];
}

function standardSteps(ctx: PlanContext, session: Session): SessionStep[] {
  const steps: SessionStep[] = [];
  const { h, units } = ctx;
  // GAM-11: a wrong guess in the last 24 hours puts its carriers into this echo, even in the first sessions.
  const carriers = carrierCards(recentCarriers(ctx.input.events, ctx.now), ctx);
  if (ctx.early && carriers.length) steps.push({ type: 'echo', trials: cardTrials(carriers, ctx, 'echo') });
  if (!ctx.early) {
    const echoIds = new Set([...h.againYesterday, ...h.youngErrors.map((e) => errorCardId(e.id)), ...carriers.map((d) => d.id)]);
    const echoAll = [...echoIds].flatMap((id) => {
      const d = ctx.cards.get(id);
      return d && ctx.unlocks.isUnlocked(id) ? [d] : [];
    }).sort((a, b) => a.r - b.r);
    // VOC-13 applies to the whole session queue: echo and review together.
    const { due: kept, contrasts } = separateConfusions([...echoAll, ...ctx.due.filter((d) => !echoIds.has(d.id))], ctx);
    const keptIds = new Set(kept.map((d) => d.id));
    const echo = echoAll.filter((d) => keptIds.has(d.id));
    if (echo.length) steps.push({ type: 'echo', trials: cardTrials(echo, ctx, 'echo') });
    const due = kept.filter((d) => !echoIds.has(d.id));
    const review = due.slice(0, Math.max(0, ctx.cap - echo.length));
    if (review.length || contrasts.length) steps.push({ type: 'review', trials: [...cardTrials(review, ctx, 'review'), ...contrasts] });
  }
  const events = ctx.input.events;
  // S36: delayed checks come before anything is shown again, so they measure the day, not the last minute (GAM-16).
  for (const probe of capProbes(probesDue(units, h.completedSteps, ctx.progress, ctx.now, ctx.today))) {
    const trials = probeTrials(probe, { units, cat: ctx.cat, unlocks: ctx.unlocks, cards: ctx.cards });
    if (trials.length) steps.push({ type: 'probe', probe, trials });
  }
  for (const re of capReencounters(reencountersDue(units, h.completedSteps, ctx.today))) steps.push(reencounterStep(re, units, events));
  const check = checksOpen(units, ctx.progress)[0];
  if (check) {
    steps.push({ type: 'check', unit: check.id, items: check.check.items, free: check.check.free_response, dialogue: check.check.cando_task, placeout: false });
    return steps;
  }
  const next = session.next;
  if (!next?.open) return steps;
  // S74: the rest of a lesson already begun is not held back. Its new words are in the reviews, and the stop said that
  // the rest comes next time. A step left open counts (S80: the stop inside a words step that is the first of its
  // lesson), as it does for `lessonScene`: the words it introduced are cards already.
  const begun = events.some((e) => e.type === 'step' && e.context === 'unit' && e.unit === next.unit.id && e.n === next.n);
  const release = releaseDecision({
    cards: [...ctx.cards.values()].map((d) => d.card), newCards: begun ? 0 : newCardCount(next.unit, next.n), now: ctx.now, dailyMinutes: ctx.dailyMinutes,
    secondsPerReview: ctx.secondsPerReview, retention: ctx.retention, firstAttempts: h.firstAttempts,
    placed: new Set(ctx.placed.values()),
  });
  session.release = release;
  if (release.release) {
    // S48: the scene is the lesson, unless the learner asked for the classic one or is part-way through it.
    const scene = lessonScene(next, events, ctx.input.classic);
    if (scene) steps.push({ type: 'scene', unit: next.unit.id, scene });
    else steps.push(...unitSessionSteps(next.unit, next.n, { events, completedSteps: h.playedSteps, units, seed: ctx.seed, rest: true }));
    return steps;
  }
  session.notes.push(release.reason === 'accuracy' ? 'held_accuracy' : 'held_budget');
  // Held: re-encounters and replays fill the time; with none due, the latest episode plays again.
  if (!steps.some((s) => s.type === 'reencounter')) {
    const played = [...units].reverse().find((u) => h.playedSteps.some((s) => s.kind === 'episode' && s.unit === u.id));
    if (played) steps.push(reencounterStep({ kind: 'episode', ref: played.episode.id, unit: played.id, stage: 0 }, units, events));
  }
  return steps;
}

export function plan(input: PlanInput, pre?: PlanContext): Session {
  const ctx = pre ?? planContext(input);
  const size = input.size ?? (isWelcomeBack(ctx.h) ? 'welcome' : 'standard');
  const session: Session = {
    size, steps: [], dueCount: ctx.due.length, showDueCount: size !== 'welcome', notes: [],
    next: nextSession(ctx.units, ctx.progress, ctx.today), release: null, freshStart: freshStartOffer(input.events, input.now), cap: ctx.cap,
  };
  const perMinute = 60 / ctx.secondsPerTrial;
  switch (size) {
    case 'minimum': {
      const due = ctx.due.slice(0, MINIMUM_SESSION_REVIEWS);
      const listening = due.length ? null : listeningStep(ctx);
      if (due.length) session.steps.push({ type: 'review', trials: cardTrials(due, ctx, 'review') });
      else if (listening) session.steps.push(listening);
      break;
    }
    case 'short': {
      const n = Math.min(ctx.cap, Math.floor(SHORT_SESSION_MINUTES * perMinute));
      const due = ctx.due.slice(0, n);
      if (due.length) session.steps.push({ type: 'review', trials: cardTrials(due, ctx, 'review') });
      break;
    }
    case 'welcome': {
      session.notes.push('welcome_back');
      const known = [...ctx.cards.values()].filter((d) => ctx.unlocks.isUnlocked(d.id)).sort((a, b) => a.r - b.r);
      const order = welcomeOrder(onePerFamily(ctx.due), onePerFamily(known), Math.floor(WELCOME_MINUTES * perMinute));
      if (order.length) session.steps.push({ type: 'review', trials: cardTrials(order, ctx, 'review') });
      break;
    }
    case 'extra':
      session.steps.push(...extraSteps(ctx));
      break;
    case 'standard':
      session.steps.push(...standardSteps(ctx, session));
      if (missingStrands(input.events, input.now).length) session.notes.push('strands_missing');
      break;
  }
  const unitStep = session.steps.find((s) => s.type === 'unit' || s.type === 'scene');
  const close: SessionStep = { type: 'close', lastOfUnit: false };
  if (unitStep?.type === 'unit' || unitStep?.type === 'scene') {
    const unit = ctx.units.find((u) => u.id === unitStep.unit);
    close.unit = unitStep.unit;
    if (unit && (unitStep.type === 'scene' ? unitStep.scene.session : unitStep.n) === lastSessionOf(unit)) {
      close.lastOfUnit = true;
      close.mission = unit.mission;
    }
  }
  session.steps.push(close);
  return session;
}
