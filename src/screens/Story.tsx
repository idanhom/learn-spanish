/**
 * The coverage dial of an episode (S16): the mean current retrievability of its tokens' items, names counted as
 * known. It never says "you know". Shown in the Practice tab's episode list (S33) and on the episode page.
 */
import { clock, lexicon, projection } from '../app/state';
import type { Unit } from '../content/types';
import { t } from '../copy';
import { episodeCoverage } from '../learner/coverage';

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
