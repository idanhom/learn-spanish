/**
 * `#/me/checks` (ASM-30, ASM-12): per unit, its check's immediate first-attempt accuracy and, beside it, the
 * delayed check 21 to 35 days after the unit's last session. Until the delayed check has run, the view says when
 * it opens (the placeholder). Each is its own measure.
 */
import { events, units } from '../../app/state';
import { t } from '../../copy';
import { percent, unitChecks } from '../../progress/checks';
import { dateText } from '../../ui/dates';
import { MeView } from './BackToMe';

export function ChecksView() {
  const rows = unitChecks(units.value ?? [], events.value);
  return (
    <MeView title={t('progress.views.checks')}>
      <p class="muted">{t('progress.checks_help')}</p>
      {!rows.length && <p>{t('progress.checks_none')}</p>}
      <ul class="plain-list">
        {rows.map((r) => (
          <li key={r.unit.id} class="card">
            <h2 class="h-small">{r.unit.title}</h2>
            <p>
              {r.immediate
                ? t('progress.check_now', { p: percent(r.immediate), c: r.immediate.correct, n: r.immediate.total })
                : t(r.placedOut ? 'progress.check_placed_out' : r.finished ? 'progress.check_open' : 'progress.check_later')}
            </p>
            <p>
              {r.delayed
                ? t('progress.check_delayed', { p: percent(r.delayed), c: r.delayed.correct, n: r.delayed.total })
                : r.opensOn
                  ? t('progress.delayed_opens', { from: dateText(r.opensOn), to: dateText(r.closesOn ?? r.opensOn) })
                  : t('progress.delayed_after')}
            </p>
          </li>
        ))}
      </ul>
    </MeView>
  );
}
