/**
 * `#/unit/<UNIT>` (app-architecture "Routes and screens"): the unit's situation, its episode once unlocked, one
 * list of its sessions, each with its scene, and the unit check (S59, `unitRows`), its can-dos (with a practice run of a can-do's task once it has
 * been run; never the check dialogue, ASM-13), its errand conversations already run, to run again (S44), the
 * mission (self-reported, ASM-25) and the unit check: open once
 * every session is complete, or place-out before session 1 (APP-18). A skipped unit can be taken from the start (S45).
 * A unit with a prep pack ends on "Practise with a person", open once its lessons are done (`src/person/pack.ts`).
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
import { packOpen } from '../person/pack';
import { cancelPlaceOutEvent, nextSession, placeOutOffered, placeOutStep, scenesEndAt, unitProgress } from '../planner';
import type { SessionStep } from '../planner/types';
import type { Step } from '../store/events';
import { unlockedEpisodes } from '../story/plan';
import { whenText } from '../ui/dates';
import { reservedForCheck } from './DialogueScreen';
import { unitRows, type UnitRow } from './unitRows';

const look = (r: UnitRow) => (r.main ? 'btn btn-primary btn-main' : 'btn');

function stateText(r: UnitRow, today: string): string {
  if (r.state === 'done') return t('unit.done_on', { when: whenText(r.day ?? today, today) });
  if (r.state === 'opens') return t('unit.opens_on', { when: whenText(r.opensOn ?? today, today) });
  return t(r.state === 'skipped' ? 'unit.skipped' : 'unit.later');
}

export function UnitPage({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const us = units.value;
  if (!us) return <p aria-busy="true">{t('today.loading')}</p>;
  const unit = us.find((u) => u.id === id);
  const back = (
    <p>
      <a class="link-tap" href="#/path">{t('unit.back')}</a>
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

  // In a preview (S51) everything opens, as for a learner who got there.
  const open = preview.value;
  const rows = unitRows({
    unit, completed: progress?.completed ?? new Map(), skipped: progress?.placedOut === true, next: next?.unit.id === unit.id ? next : null, preview: open,
  });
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
      {scenesEndAt(us ?? [], unit) && <p class="muted">{t('unit.no_scenes')}</p>}
      {(open || unlockedEpisodes(us, evs).includes(unit)) && (
        <p>
          <a href={`#/story/${unit.episode.id}`}>{t('unit.episode')}</a> <span lang="es-MX">{unit.episode.title_es}</span>
        </p>
      )}
      <h2 class="visually-hidden">{t('unit.sessions')}</h2>
      {(unit.play?.scenes.length ?? 0) > 1 && <p class="note">{t('scene.rest')}</p>}
      <ol class="unit-rows">
        {rows.map((r) => (
          <li key={r.n} class={`card${r.main ? ' is-next' : ''}`} data-session={r.n}>
            <h3>{t('unit.session_n', { n: r.n, title: r.title })}</h3>
            {r.scene && <p>{r.scene.goal_en}</p>}
            {r.state !== 'open' && r.state !== 'next' && <p class="muted">{stateText(r, today)}</p>}
            {r.action === 'scene' && r.scene && (
              <button type="button" class={look(r)} disabled={busy} onClick={() => void start({ type: 'scene', unit: unit.id, scene: r.scene! }, r.n)}>
                {t(r.state === 'done' ? 'scene.replay' : 'scene.play')}
              </button>
            )}
            {(r.action === 'session' || r.classic) && (
              <button type="button" class={r.classic ? 'btn btn-quiet' : look(r)} disabled={busy} onClick={() => void (open ? start(undefined, r.n) : startNext())}>
                {open ? t('preview.open_session', { n: r.n }) : r.classic ? t('scene.classic') : t('unit.start_session', { n: r.n })}
              </button>
            )}
          </li>
        ))}
        <li class="card unit-check">
          <h3>{t('unit.check')}</h3>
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
              <button type="button" class={open ? 'btn' : 'btn btn-primary btn-main'} disabled={busy} onClick={() => void start(check)}>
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
        </li>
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
      {unit.prep_pack && (
        <div class="person-offer">
          <h2>{t('person.title')}</h2>
          {packOpen(unit, progress, open) ? (
            <>
              <p>{t('person.offer')}</p>
              <a class="btn" href={`#/person/${unit.id}`}>{t('person.open')}</a>
            </>
          ) : (
            <p class="muted">{t('person.locked')}</p>
          )}
        </div>
      )}
    </section>
  );
}
