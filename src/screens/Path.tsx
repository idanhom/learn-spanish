/**
 * `#/path`: the course's stages and units in course order, each built unit with its situation and where the learner
 * is: done, the current unit ("Session 2 of 6"), started, or not started yet. A unit opens its page, where the next
 * session can start. Above the list, the skip-ahead test for a learner who knows more (S45). Units not built yet fold into one line per stage ("Coming later", never an error).
 */
import { useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { preview, switchPreview } from '../app/preview';
import { go } from '../app/router';
import { startSkip } from '../app/session';
import { course } from '../content';
import { clock, events, units } from '../app/state';
import { schedulingDay } from '../core/day';
import { t } from '../copy';
import { lastWritten } from '../planner/end';
import { nextSession, sessionNumbers, unitProgress } from '../planner/progress';
import { skipAvailable } from '../planner/skipahead';
import type { Step } from '../store/events';

export function Path() {
  const [busy, setBusy] = useState(false);
  const us = units.value ?? [];
  const loaded = new Map(us.map((u) => [u.id, u]));
  const steps = events.value.filter((e): e is Step => e.type === 'step'); // with undone skips, which are not "completed"
  const progress = unitProgress(us, steps);
  const next = nextSession(us, progress, schedulingDay(clock.now()));
  const written = lastWritten(course, us);
  const state = (id: string): string => {
    const u = loaded.get(id);
    const p = progress.get(id);
    if (!u || preview.value) return ''; // a preview marks units done only to open what follows
    const total = sessionNumbers(u).length;
    if (p?.placedOut) return t('path.placed_out');
    if (p?.lastSessionDay !== undefined) return t('path.done');
    if (next?.unit.id === id) return t('path.current', { n: next.n, total });
    return p?.completed.size ? t('path.started', { n: p.completed.size, total }) : t('path.not_started');
  };
  const test = async () => {
    unlockAudio();
    if (busy) return;
    setBusy(true);
    const run = await startSkip();
    setBusy(false);
    if (run) go('#/session');
  };
  return (
    <section class="path">
      <h1>{t('path.title')}</h1>
      {!preview.value && (
        <div class="btn-row">
          {skipAvailable(us, events.value) && (
            <button type="button" class="btn btn-small" disabled={busy} onClick={() => void test()}>
              {t('path.skip')}
            </button>
          )}
          <button type="button" class="btn btn-small" onClick={() => switchPreview(true)}>
            {t('preview.start')}
          </button>
        </div>
      )}
      {course.stages.map((s) => {
        const built = s.units.filter((id) => loaded.has(id));
        const later = s.units.length - built.length;
        return (
          <section key={s.id} class="stage">
            <h2>{s.title_en}</h2>
            {built.length > 0 && (
              <ol class="path-units">
                {built.map((id) => {
                  const u = loaded.get(id);
                  if (!u) return null;
                  const current = !preview.value && next?.unit.id === id;
                  return (
                    <li key={id} class={current ? 'path-unit is-current' : 'path-unit'} aria-current={current ? 'step' : undefined}>
                      <a href={`#/unit/${id}`} lang="es-MX">{u.title}</a>
                      <span class="path-situation">{u.situation_en}</span>
                      <span class="muted path-state">{state(id)}</span>
                      {id === written && course.stages.some((x) => x.units.some((y) => !loaded.has(y))) && (
                        <span class="note path-written">{t('path.written_to')}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
            {later > 0 && <p class="muted">{t(later === 1 ? 'path.later_one' : 'path.later', { n: later })}</p>}
          </section>
        );
      })}
    </section>
  );
}
