/**
 * `#/today` (app-architecture "Routes and screens"): can-dos first (MOT-18), the next subgoal by name, the due
 * count (hidden in a welcome-back session, MOT-08) and one main button, with the other choices behind one link
 * (S57, amends MOT-14); due reviews stay under scheduler control. The first tap unlocks audio for the session
 * (SPE-05). Below: the fresh-start offer, the iOS notice, the weekly ring and the if-then plan (src/habits/HomeCards.tsx), and "Update ready" when a new build
 * waits (ARC-03; Today is a between-exercise surface). A first launch opens `#/welcome` once.
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { preview } from '../app/preview';
import { readPrefs } from '../app/prefs';
import { go } from '../app/router';
import { currentRun, endUnfinished, startSession, startSkip } from '../app/session';
import { clock, events, lexicon, projection, startError, units } from '../app/state';
import { UpdateReady } from '../app/UpdateReady';
import { t } from '../copy';
import { HomeCards } from '../habits/HomeCards';
import { MomentsLine } from '../habits/MomentsCard';
import { needsWelcome } from '../habits/onboarding';
import { welcomeShown } from './Welcome';
import { course } from '../content';
import type { Unit } from '../content/types';
import { openPack } from '../person/pack';
import { courseEnd } from '../planner/end';
import { heldLesson, isWelcomeBack, lessonDoneOn, lessonScene, lessonTitle, nextSession, planContext, reviewMinutes, sceneOf, scenesEndAt, sessionChoices, sessionNumbers, shortReviewMinutes, skipOpen, type Choice } from '../planner';
import { TodayCandos } from '../progress/TodayCandos';
import { todayLayout } from './todayLayout';
import type { AppEvent } from '../store/events';
import { whenText } from '../ui/dates';

/** `minutes`: what the reviews button starts (the short session), so it says how long it takes and not "only". */
function choiceLabel(c: Choice, started: boolean, minutes: number): string {
  if (c.kind === 'continue') {
    if (!c.title_en) return t('planner.choices.practice');
    return t(started ? 'planner.choices.continue' : 'planner.choices.start', { title: c.title_en });
  }
  if (c.kind === 'check') return t('planner.choices.check', { title: c.title_en ?? '' });
  if (c.kind === 'reviews') return minutes <= 1 ? t('planner.choices.reviews_one') : t('planner.choices.reviews', { n: minutes });
  return t(`planner.choices.${c.kind}`);
}

/** True when some step of the choice's lesson already ran (Continue), false for a lesson not begun (Start). */
function startedSession(evs: readonly AppEvent[], c: Choice): boolean {
  return evs.some((e) => e.type === 'step' && e.context === 'unit' && e.unit === c.unit && e.n === c.n)
    || (c.scene === true && evs.some((e) => e.type === 'turn' && e.dialogue.startsWith(`scn.${c.unit}.`)
      && sceneOf(units.value?.find((u) => u.id === c.unit) as Unit, c.n ?? 0)?.id === e.dialogue));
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
  const first = projection.value !== null && !preview.value && needsWelcome(evs, readPrefs().welcomed) && !welcomeShown();
  useEffect(() => {
    if (first) go('#/welcome');
  }, [first]);

  if (startError.value) return <p class="banner banner-bad">{t('shell.start_error')}</p>;
  if (first || !ctx || !us) return <p aria-busy="true">{t('today.loading')}</p>;

  const next = nextSession(us, ctx.progress, ctx.today);
  // A session left part-way stays resumable; starting another ends it (not completed).
  const paused = currentRun.value !== null;
  const welcome = isWelcomeBack(ctx.h);
  // A test left part-way is what "Resume the session" opens; after a reload the log still holds it (S45).
  const choices = sessionChoices(ctx).filter((c) => c.kind !== 'skip' || currentRun.value?.step?.type !== 'skip');
  const testing = skipOpen(us, evs, ctx.now);
  // The first sessions plan no reviews (APP-14), so their count would only confuse.
  const showDue = !welcome && ctx.due.length > 0 && !ctx.early;
  // What today asks, in minutes (S72): a count of cards says nothing about the time.
  const dueMinutes = reviewMinutes(ctx.due.length, ctx.cap, ctx.secondsPerTrial);
  const held = heldLesson(ctx);
  // After the last written lesson Today says so, with what to do next (a preview marks units done only to open them).
  const end = !next && !preview.value ? courseEnd(course, us, ctx.progress) : null;
  const pack = end ? openPack(us, ctx.progress) : undefined;
  // The next lesson opens on a later day, but its scene may be played now, as on the unit page (S59).
  const early = next && !next.open && next.opensOn && !paused ? lessonScene(next, evs) : undefined;
  const playNow = async () => {
    unlockAudio();
    if (busy || !next || !early) return;
    setBusy(true);
    const run = await startSession('standard', [{ type: 'scene', unit: next.unit.id, scene: early }]);
    setBusy(false);
    if (run) go('#/session');
  };

  const pick = async (c: Choice, classic = false) => {
    unlockAudio();
    if (busy) return;
    if (c.kind === 'conversation' && c.ref) return go(`#/dialogue/${c.ref}`);
    if (c.kind === 'replay' && c.ref) return go(`#/story/${c.ref}`);
    setBusy(true);
    const run = await (c.kind === 'skip' ? startSkip() : startSession(c.size, undefined, { classic }));
    setBusy(false);
    if (run) go('#/session');
  };

  const { main, others, classic } = todayLayout(choices, paused, Boolean(testing));
  const button = (c: Choice, look = '') => (
    <button type="button" class={`btn btn-wide${look}`} disabled={busy} onClick={() => void pick(c)}>
      {c.kind === 'skip' && testing ? t('planner.choices.skip_continue') : choiceLabel(c, startedSession(evs, c), shortReviewMinutes(ctx.due.length, ctx.cap, ctx.secondsPerTrial))}
    </button>
  );

  return (
    <section class="today">
      <h1>{t('today.title')}</h1>
      {/* With no lesson left there is no unit whose goals lie ahead: the end of the course says what was reached. */}
      {!end && <TodayCandos unitId={next?.unit.id} />}
      {/* After "Done for today" the screen answers first that the day is done; what it still offers is extra. */}
      {!paused && !next?.open && lessonDoneOn(evs, ctx.today) && <p class="subgoal day-done">{t('today.done')}</p>}
      {next && !next.open && next.opensOn && (
        <p class="subgoal">{t('today.opens_on', { title: lessonTitle(next, evs), when: whenText(next.opensOn, ctx.today) })}</p>
      )}
      {early && (
        <p class="muted play-now">
          {t('scene.rest')}{' '}
          <button type="button" class="btn btn-small" disabled={busy} onClick={() => void playNow()}>{t('today.play_now')}</button>
        </p>
      )}
      {next && next.open && next.n === sessionNumbers(next.unit)[0] && scenesEndAt(us, next.unit) && !paused && (
        <p class="muted">{t('unit.no_scenes')}</p>
      )}
      {held && <p class="subgoal">{t(`today.held_${held.reason}`, { title: held.title })}</p>}
      {!next && !end && <p>{t('today.nothing')}</p>}
      {end && (
        <div class="card course-end">
          <h2>{t('today.end_title')}</h2>
          <p>
            {end.later > 0 ? t('today.end_body', { n: end.units, last: end.last.title, later: end.later }) : t('today.end_body_all', { n: end.units })}
          </p>
          <p>{t('today.end_keep')}</p>
          {pack && (
            <p>
              {t('today.end_person')} <a href={`#/person/${pack.id}`}>{t('person.open')}</a>
            </p>
          )}
          <p>
            <a href="#/me">{t('today.end_can')}</a>
          </p>
        </div>
      )}
      {showDue && <p class="muted">{dueMinutes === 1 ? t('today.due_one') : t('today.due', { n: dueMinutes })}</p>}
      <h2 class="visually-hidden">{t('today.choose')}</h2>
      <ul class="choices">
        {(paused || main) && (
          <li>
            {paused || !main
              ? <button type="button" class="btn btn-primary btn-wide btn-main" onClick={() => go('#/session')}>{t('today.resume')}</button>
              : button(main, ' btn-primary btn-main')}
          </li>
        )}
        {(others.length > 0 || classic) && (
          <li>
            <details class="more">
              <summary>{t('today.other')}</summary>
              <ul class="choices">
                {others.map((c, i) => <li key={`${c.kind}${i}`}>{button(c)}</li>)}
                {/* The classic lesson beside a scene is one tap further away (amends S57): the scene is the lesson. */}
                {classic && (
                  <li>
                    <button type="button" class="btn btn-wide" disabled={busy} onClick={() => void pick(classic, true)}>{t('scene.classic')}</button>
                  </li>
                )}
              </ul>
            </details>
          </li>
        )}
      </ul>
      {!preview.value && <MomentsLine />}
      <UpdateReady before={endUnfinished} />
      {!preview.value && <HomeCards />}
    </section>
  );
}
