/**
 * `#/story/<episode id>`: an unlocked episode outside a session (app-architecture "Routes and screens"). The learner
 * plays its scenes again with captions, glosses and the latest branch; no prediction and no questions. The run is
 * logged as a `step` with context `replay`: no progress and no active-day credit (APP-09). The transcript with
 * glosses opens after the first full play.
 */
import { useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { append, clock, events, units } from '../app/state';
import { preview } from '../app/preview';
import { t } from '../copy';
import { Transcript } from '../story/Beats';
import { latestBranch, playedOnce, unlockedEpisodes } from '../story/plan';
import { StoryPlayer } from '../story/StoryPlayer';
import { BackLink } from '../ui/BackLink';
import { CoverageDial } from './Story';

export function EpisodeScreen({ id }: { id: string }) {
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(0);
  const [round, setRound] = useState(0);
  const us = units.value;
  if (!us) return <p aria-busy="true">{t('today.loading')}</p>;
  const unit = us.find((u) => u.episode.id === id);
  const back = <BackLink />;
  if (!unit) return <section>{back}<p>{t('story.not_found')}</p></section>;
  if (!preview.value && !unlockedEpisodes(us, events.value).includes(unit)) return <section>{back}<p>{t('story.locked')}</p></section>;
  const ep = unit.episode;
  const lookup = (items: string[], token: string) => void append({ type: 'exposure', items, source: 'lookup', ref: ep.id, token });

  const done = async () => {
    await append({ type: 'step', unit: unit.id, activity: ep.id, kind: 'episode', strand: 'input', ms: Math.round(clock.now() - started), completed: true, context: 'replay' });
    setPlaying(false);
    setRound(round + 1);
  };

  return (
    <section class="episode">
      {back}
      <h1 lang="es-MX">{ep.title_es}</h1>
      <p class="muted">{unit.title}</p>
      <CoverageDial unit={unit} />
      {playing ? (
        <StoryPlayer key={round} unit={unit} mode="route" stepRef={ep.id} onDone={() => void done()} />
      ) : (
        <>
          {round > 0 && <p class="note-block">{t('story.replayed')}</p>}
          <div class="btn-row">
            <button type="button" class="btn btn-primary" onClick={() => {
              unlockAudio();
              setStarted(clock.now());
              setPlaying(true);
            }}>
              {t('story.play_episode')}
            </button>
          </div>
          {playedOnce(unit, events.value) && <Transcript episode={ep} unit={unit} option={latestBranch(events.value, ep.id)} onLookup={lookup} />}
        </>
      )}
    </section>
  );
}
