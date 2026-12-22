/**
 * `#/unit/<UNIT>` (app-architecture "Routes and screens"): the unit's situation, its episode once unlocked, its
 * sessions with what is done and what opens next, its can-dos (with a practice run of a can-do's task once it has
 * been run; never the check dialogue, ASM-13), its errand conversations already run, to run again (S44), the
 * mission (self-reported, ASM-25) and the unit check: open once
 * every session is complete, or place-out before session 1 (APP-18). A skipped unit can be taken from the start (S45). Progress views and the prep pack are part 4.
 */
import { useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { preview } from '../app/preview';
import { go } from '../app/router';
import { startPreviewed, startSession } from '../app/session';
import { append, clock, events, units } from '../app/state';
import { schedulingDay } from '../core/day';
import { t } from '../copy';
import { errandsToRedo } from '../dialogue';
import { cancelPlaceOutEvent, nextSession, placeOutOffered, placeOutStep, unitProgress } from '../planner';
import type { SessionStep } from '../planner/types';
import type { Step } from '../store/events';
import { unlockedEpisodes } from '../story/plan';
import { whenText } from '../ui/dates';
import { reservedForCheck } from './DialogueScreen';

export function UnitPage({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const us = units.value;
  if (!us) return <p aria-busy="true">{t('today.loading')}</p>;
  const unit = us.find((u) => u.id === id);
  const back = (
    <p>
      <a href="#/path">{t('unit.back')}</a>
    </p>
  );
  if (!unit) return <section>{back}<p>{t('unit.not_found')}</p></section>;
  const evs = events.value;
  const steps = evs.filter((e): e is Step => e.type === 'step'); // with undone skips, which are not "completed"
  const progressAll = unitProgress(us, steps);
  const progress = progressAll.get(unit.id);
  const today = schedulingDay(clock.now());
  const next = nextSession(us, progressAll, today);
  const allDone = progress?.lastSessionDay !== undefined;
  const ran = new Set(evs.flatMap((e) => (e.type === 'dialogue' ? [e.dialogue] : [])));
  const errands = errandsToRedo(unit, evs);
  const scenes = unit.play?.scenes ?? [];

  // In a preview (S51) everything opens, as for a learner who got there.
  const open = preview.value;
  const start = async (step: SessionStep | undefined, n?: number) => {
    unlockAudio();
    if (busy) return;
    setBusy(true);
    const run = await (open ? startPreviewed(unit, n, step) : step ? startSession('standard', [step]) : null);
    setBusy(false);
    if (run) go('#/session');
  };
  const takeBack = async () => {
    if (busy) return;
    setBusy(true);
    await append(cancelPlaceOutEvent(unit.id));
    setBusy(false);
  };
  // The next session of this unit, planned as from Today (reviews and the lesson), when it is open.
  const startNext = async () => {
    unlockAudio();
    if (busy) return;
    setBusy(true);
    const run = await startSession('standard', undefined, { classic: true });
    setBusy(false);
    if (run) go('#/session');
  };
  const check: SessionStep = { type: 'check', unit: unit.id, items: unit.check.items, free: unit.check.free_response, dialogue: unit.check.cando_task, placeout: false };

  return (
    <section class="unit-page">
      {back}
      <h1>{unit.title}</h1>
      <p>{unit.situation_en}</p>
      {(open || unlockedEpisodes(us, evs).includes(unit)) && (
        <p>
          <a href={`#/story/${unit.episode.id}`}>{t('unit.episode')}</a> <span lang="es-MX">{unit.episode.title_es}</span>
        </p>
      )}
      {scenes.map((scene, i) => {
        const before = scenes[i - 1];
        const ready = open || !before || progress?.completed.has(before.session) === true;
        const played = !open && progress?.completed.has(scene.session) === true;
        return (
          <div key={scene.id} class="card">
            <h2>{t('scene.offer', { n: scene.session, title: scene.title_en })}</h2>
            <p>{scene.goal_en}</p>
            {ready
              ? <button type="button" class={played ? 'btn' : 'btn btn-primary'} disabled={busy} onClick={() => void start({ type: 'scene', unit: unit.id, scene }, scene.session)}>{t(played ? 'scene.replay' : 'scene.play')}</button>
              : <p class="muted">{t('scene.later', { n: before?.session ?? 0 })}</p>}
          </div>
        );
      })}
      {scenes.length > 1 && <p class="note">{t('scene.rest')}</p>}
      <h2>{t('unit.sessions')}</h2>
      <ol class="sessions">
        {unit.sessions.map((s) => {
          const day = progress?.completed.get(s.n);
          const isNext = next?.unit.id === unit.id && next.n === s.n;
          const state = progress?.placedOut ? t('unit.skipped') : day
            ? t('unit.done_on', { when: whenText(day, today) })
            : isNext ? (next.open ? t('unit.next') : next.opensOn ? t('unit.opens_on', { when: whenText(next.opensOn, today) }) : t('unit.later')) : t('unit.later');
          return (
            <li key={s.n}>
              <span>{t('unit.session_n', { n: s.n, title: s.title_en })}</span> {!open && <span class="muted">{state}</span>}
              {open && (
                <div>
                  <button type="button" class="btn btn-small" disabled={busy} onClick={() => void start(undefined, s.n)}>
                    {t('preview.open_session', { n: s.n })}
                  </button>
                </div>
              )}
              {!open && isNext && next.open && (
                <div>
                  <button type="button" class="btn btn-primary btn-small" disabled={busy} onClick={() => void startNext()}>
                    {t('unit.start_session', { n: s.n })}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <h2>{t('unit.candos')}</h2>
      <ul class="candos">
        {unit.cando.map((c) => (
          <li key={c.id}>
            {c.you_en}
            {c.task && (open || ran.has(c.task)) && !reservedForCheck(c.task) && (
              <>
                {' '}
                <a href={`#/dialogue/${c.task}`}>{t('unit.practise')}</a>
              </>
            )}
          </li>
        ))}
      </ul>
      {errands.length > 0 && (
        <>
          <h2>{t('unit.errands')}</h2>
          <ul class="link-list">
            {errands.map((e) => (
              <li key={e.id}>
                <a href={`#/dialogue/${e.id}`}>{e.text}</a>
                {e.errand && <span class="muted"> {t(`dialogue.errand_family.${e.errand}`)}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2>{t('unit.mission')}</h2>
      <p>{unit.mission.text_en}</p>
      <p class="note">{t('unit.mission_note')}</p>
      <h2>{t('unit.check')}</h2>
      {progress?.checkDay && !open ? (
        <p>{t('unit.check_done', { when: whenText(progress.checkDay, today) })}</p>
      ) : progress?.placedOut ? (
        <>
          <p>{t('unit.placed_out')}</p>
          <button type="button" class="btn" disabled={busy} onClick={() => void takeBack()}>
            {t('unit.take')}
          </button>
        </>
      ) : allDone || open ? (
        <>
          {!open && <p>{t('unit.check_open')}</p>}
          <button type="button" class="btn btn-primary" disabled={busy} onClick={() => void start(check)}>
            {t('unit.check_start')}
          </button>
        </>
      ) : (
        <p class="muted">{t('unit.check_locked')}</p>
      )}
      {!open && placeOutOffered(unit, progress) && (
        <button type="button" class="btn" disabled={busy} onClick={() => void start(placeOutStep(unit))}>
          {t('planner.choices.placeout')}
        </button>
      )}
    </section>
  );
}
