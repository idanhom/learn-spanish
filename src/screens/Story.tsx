/**
 * `#/story`: the episodes unlocked so far (the episode step played in a session, or the unit placed out), in course
 * order, each with the coverage dial (S16): the mean current retrievability of its tokens' items, names counted as
 * known. It never says "you know". A tap opens the episode at `#/story/<id>`.
 */
import { clock, events, lexicon, projection, units } from '../app/state';
import type { Unit } from '../content/types';
import { t } from '../copy';
import { episodeCoverage } from '../learner/coverage';
import { unlockedEpisodes } from '../story/plan';

export function CoverageDial({ unit }: { unit: Unit }) {
  const index = lexicon.value;
  const cards = projection.value?.state.cards;
  if (!index || !cards) return null;
  const c = episodeCoverage(unit, index, cards, clock.now());
  const pct = Math.round(c.value * 100);
  return (
    <p class="coverage">
      <span>{t('learner.coverage')}</span>{' '}
      <meter min={0} max={100} value={pct} aria-label={t('learner.coverage')} /> <span>{t('story.percent', { n: pct })}</span>
    </p>
  );
}

export function Story() {
  const us = units.value;
  if (!us) return <p aria-busy="true">{t('today.loading')}</p>;
  const open = unlockedEpisodes(us, events.value);
  return (
    <section>
      <h1>{t('story.title')}</h1>
      {open.length === 0 && <p>{t('story.none')}</p>}
      <ol class="episodes">
        {open.map((u) => (
          <li key={u.id} class="card">
            <a href={`#/story/${u.episode.id}`}>
              <span lang="es-MX">{u.episode.title_es}</span>
            </a>
            <p class="muted">{u.title}</p>
            <CoverageDial unit={u} />
          </li>
        ))}
      </ol>
    </section>
  );
}
