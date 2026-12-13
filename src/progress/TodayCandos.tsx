/**
 * Can-dos on the home screen, the primary progress display (MOT-18): the can-dos of the unit in progress with their
 * first success or achieved state, and how many are achieved in all. Word totals and time stay on the Me tab,
 * smaller and secondary. A can-do is a statement of what the learner can do, never a prize (MOT-02).
 */
import { useMemo } from 'preact/hooks';
import { events, units } from '../app/state';
import { t } from '../copy';
import { candoCounts, candoViews } from './candos';
import { CandoList } from './Cards';

export function TodayCandos({ unitId }: { unitId: string | undefined }) {
  const us = units.value ?? [];
  const evs = events.value;
  const views = useMemo(() => candoViews(us, evs), [us, evs]);
  const counts = candoCounts(views);
  const current = views.filter((v) => v.unit === unitId);
  if (!views.length) return null;
  return (
    <section class="today-candos" aria-label={t('progress.candos_title')}>
      <h2 class="h-small">{t('progress.candos_title')}</h2>
      <CandoList views={current.length ? current : views.slice(0, 3)} units={us} />
      {(counts.achieved > 0 || counts.first_success > 0) && (
        <p class="muted">{t('progress.cando_counts', { a: counts.achieved, f: counts.first_success })}</p>
      )}
    </section>
  );
}
