/**
 * `#/practice` (S33): what the learner can practise on their own, outside the planned sessions. The story episodes
 * unlocked so far, each with its coverage dial (S16); the conversations already met in a session, to run again
 * (never a unit's check dialogue before its check, ASM-13), the errand conversations among them, which are redone
 * here by choice after their one scheduled replay (S44); the mistakes notebook (`#/practice/notebook`); and the
 * weekly log with outside listening and reading (`#/practice/log`). Old `#/story`, `#/me/notebook` and `#/me/log`
 * links land here.
 */
import { useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { go } from '../app/router';
import { startSession } from '../app/session';
import { events, units } from '../app/state';
import { preview } from '../app/preview';
import { t } from '../copy';
import { conversationsToRedo } from '../dialogue';
import { scenesPlayed } from '../planner/progress';
import type { SessionStep } from '../planner/types';
import { unlockedEpisodes } from '../story/plan';
import { LogView } from './me/LogView';
import { NotebookView } from './me/NotebookView';
import { CoverageDial } from './Story';

function PracticeHome() {
  const us = units.value ?? [];
  const evs = events.value;
  const episodes = preview.value ? us : unlockedEpisodes(us, evs);
  const talks = conversationsToRedo(us, evs);
  const scenes = scenesPlayed(us, evs);
  const [busy, setBusy] = useState(false);
  const play = async (step: SessionStep) => {
    unlockAudio();
    if (busy) return;
    setBusy(true);
    const run = await startSession('standard', [step]);
    setBusy(false);
    if (run) go('#/session');
  };
  // A section shows once it holds something (S75); until then one line says what will come here.
  const empty = scenes.length + episodes.length + talks.length === 0;
  return (
    <section class="page practice">
      <h1>{t('practice.title')}</h1>
      {empty && <p class="muted">{t('practice.none')}</p>}
      {scenes.length > 0 && (
        <>
          <h2>{t('practice.scenes')}</h2>
          <ul class="plain-list scenes-played">
            {scenes.map(({ unit, scene }) => (
              <li key={scene.id}>
                <button type="button" class="btn btn-wide" disabled={busy} onClick={() => void play({ type: 'scene', unit: unit.id, scene })}>
                  {scene.title_en} <span class="muted">{unit.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {(episodes.length > 0 || scenes.length > 0) && <h2>{t('practice.episodes')}</h2>}
      {episodes.length === 0 && scenes.length > 0 && <p class="muted">{t('story.none')}</p>}
      <ol class="episodes">
        {episodes.map((u) => (
          <li key={u.id} class="card">
            <a href={`#/story/${u.episode.id}`}>
              <span lang="es-MX">{u.episode.title_es}</span>
            </a>
            <p class="muted">{u.title}</p>
            <CoverageDial unit={u} />
          </li>
        ))}
      </ol>
      {talks.length > 0 && <h2>{t('practice.conversations')}</h2>}
      <ul class="link-list">
        {talks.map((c) => (
          <li key={`${c.id}:${c.text}`}>
            <a href={`#/dialogue/${c.id}`}>{c.text}</a> <span class="muted">{c.unit}</span>
            {c.errand && <span class="muted"> {t(`dialogue.errand_family.${c.errand}`)}</span>}
          </li>
        ))}
      </ul>
      <h2>{t('practice.more')}</h2>
      <ul class="link-list">
        <li>
          <a href="#/practice/notebook">{t('progress.views.notebook')}</a>
        </li>
        <li>
          <a href="#/practice/log">{t('progress.views.log')}</a>
        </li>
      </ul>
    </section>
  );
}

export function PracticeScreen({ sub }: { sub?: string | undefined }) {
  if (!units.value) return <p aria-busy="true">{t('today.loading')}</p>;
  if (sub === 'notebook') return <NotebookView />;
  if (sub === 'log') return <LogView />;
  return <PracticeHome />;
}
