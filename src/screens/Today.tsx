/**
 * `#/today` (app-architecture "Routes and screens"): can-dos first (MOT-18), the next subgoal by name, the due
 * count (hidden in a welcome-back session, MOT-08) and 2 to 4 session choices (MOT-14); due reviews stay under
 * scheduler control. The first tap unlocks audio for the session (SPE-05). Below: the fresh-start offer, the iOS
 * notice, the weekly ring and the if-then plan (src/habits/HomeCards.tsx), and "Update ready" when a new build
 * waits (ARC-03; Today is a between-exercise surface). A first launch opens `#/welcome` once.
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { readPrefs } from '../app/prefs';
import { go } from '../app/router';
import { currentRun, endUnfinished, startSession } from '../app/session';
import { clock, events, lexicon, projection, startError, units } from '../app/state';
import { UpdateReady } from '../app/UpdateReady';
import { t } from '../copy';
import { HomeCards } from '../habits/HomeCards';
import { MomentsLine } from '../habits/MomentsCard';
import { needsWelcome, unitSessionsDone } from '../habits/onboarding';
import { welcomeShown } from './Welcome';
import { isWelcomeBack, nextSession, planContext, placeOutStep, sessionChoices, type Choice } from '../planner';
import { TodayCandos } from '../progress/TodayCandos';
import type { AppEvent } from '../store/events';
import { whenText } from '../ui/dates';
import { FIRST_SESSIONS_NO_REVIEW } from '../config';

function choiceLabel(c: Choice, started: boolean): string {
  if (c.kind === 'continue') {
    if (!c.title_en) return t('planner.choices.practice');
    return t(started ? 'planner.choices.continue' : 'planner.choices.start', { title: c.title_en });
  }
  if (c.kind === 'check') return t('planner.choices.check', { title: c.title_en ?? '' });
  return t(`planner.choices.${c.kind}`);
}

/** True when some step of the choice's lesson already ran (Continue), false for a lesson not begun (Start). */
function startedSession(evs: readonly AppEvent[], c: Choice): boolean {
  return evs.some((e) => e.type === 'step' && e.context === 'unit' && e.unit === c.unit && e.n === c.n);
}

export function Today() {
  const us = units.value;
  const ready = us !== null && lexicon.value !== null && projection.value !== null;
  const evs = events.value;
  const [busy, setBusy] = useState(false);
  const ctx = useMemo(() => {
    if (!ready || !us) return null;
    const state = projection.value?.state;
    const input = { now: clock.now(), events: evs, units: us };
    return planContext(state ? { ...input, state } : input);
  }, [ready, evs, us]);
  // First launch: an empty log and the welcome never shown (it shows once, then never again).
  const first = projection.value !== null && needsWelcome(evs, readPrefs().welcomed) && !welcomeShown();
  useEffect(() => {
    if (first) go('#/welcome');
  }, [first]);

  if (startError.value) return <p class="banner banner-bad">{t('shell.start_error')}</p>;
  if (first || !ctx || !us) return <p aria-busy="true">{t('today.loading')}</p>;

  const next = nextSession(us, ctx.progress, ctx.today);
  // A session left part-way stays resumable; starting another ends it (not completed).
  const paused = currentRun.value !== null;
  const welcome = isWelcomeBack(ctx.h);
  const lessons = unitSessionsDone(evs);
  // APP-18's skip-ahead check is for learners who know some Spanish; before any lesson it waits (UX review).
  const choices = sessionChoices(ctx).filter((c) => c.kind !== 'placeout' || lessons > 0);
  // The first sessions plan no reviews (APP-14), so their count would only confuse.
  const showDue = !welcome && ctx.due.length > 0 && ctx.h.sessionsStarted >= FIRST_SESSIONS_NO_REVIEW;

  const pick = async (c: Choice) => {
    unlockAudio();
    if (busy) return;
    if (c.kind === 'conversation' && c.ref) return go(`#/dialogue/${c.ref}`);
    if (c.kind === 'replay' && c.ref) return go(`#/story/${c.ref}`);
    setBusy(true);
    const unit = c.kind === 'placeout' ? us.find((u) => u.id === c.unit) : undefined;
    const run = await startSession(unit ? 'standard' : c.size, unit ? [placeOutStep(unit)] : undefined);
    setBusy(false);
    if (run) go('#/session');
  };

  return (
    <section class="today">
      <h1>{t('today.title')}</h1>
      <TodayCandos unitId={next?.unit.id} />
      {next && !next.open && next.opensOn && (
        <p class="subgoal">{t('today.opens_on', { title: next.title_en, when: whenText(next.opensOn, ctx.today) })}</p>
      )}
      {!next && <p>{t('today.nothing')}</p>}
      {showDue && <p class="muted">{t('today.due', { n: ctx.due.length })}</p>}
      <h2 class="visually-hidden">{t('today.choose')}</h2>
      <ul class="choices">
        {paused && (
          <li>
            <button type="button" class="btn btn-primary btn-wide" onClick={() => go('#/session')}>
              {t('today.resume')}
            </button>
          </li>
        )}
        {choices.map((c, i) => (
          <li key={`${c.kind}${i}`}>
            <button type="button" class={i === 0 && !paused ? 'btn btn-primary btn-wide' : 'btn btn-wide'} disabled={busy} onClick={() => void pick(c)}>
              {choiceLabel(c, startedSession(evs, c))}
            </button>
          </li>
        ))}
      </ul>
      <MomentsLine />
      <UpdateReady before={endUnfinished} />
      <HomeCards />
    </section>
  );
}
