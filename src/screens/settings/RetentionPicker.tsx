/**
 * Target recall (MEM-03): 0.80 to 0.95, default 0.90, with the projected daily review minutes of each choice shown
 * before saving (the forecast replays the learner's own cards over 7 days). A change is a `settings` event, so
 * replay uses the value in force at each review.
 */
import { useMemo, useState } from 'preact/hooks';
import { append, clock, events, projection } from '../../app/state';
import { RETENTION_DEFAULT } from '../../config';
import { t } from '../../copy';
import { latestSettings } from '../../habits/ring';
import { forecast, medianReviewSeconds } from '../../scheduler/forecast';

const CHOICES: readonly number[] = [0.8, 0.85, 0.9, 0.95];

export function RetentionPicker() {
  const evs = events.value;
  const current = latestSettings(evs).retention ?? RETENTION_DEFAULT;
  const [picked, setPicked] = useState<number>(current);
  const [saved, setSaved] = useState(false);
  const minutes = useMemo(() => {
    const cards = [...(projection.value?.state.cards.values() ?? [])];
    const sec = medianReviewSeconds(evs);
    const now = clock.now();
    return new Map(CHOICES.map((r) => {
      const days = forecast(cards, 0, now, { retention: r, secondsPerReview: sec });
      return [r, days.length ? days.reduce((a, d) => a + d.minutes, 0) / days.length : 0];
    }));
  }, [evs.length]);
  const save = async () => {
    await append({ type: 'settings', retention: picked });
    setSaved(true);
  };
  return (
    <fieldset>
      <legend>{t('scheduler.retention_label')}</legend>
      <p class="muted">{t('scheduler.retention_help')}</p>
      <div class="btn-row">
        {CHOICES.map((r) => (
          <button key={r} type="button" class="btn btn-small" aria-pressed={picked === r} onClick={() => { setPicked(r); setSaved(false); }}>
            {t('settings.percent', { p: Math.round(r * 100) })}
          </button>
        ))}
      </div>
      <p>{t('scheduler.forecast_line', { minutes: Math.round(minutes.get(picked) ?? 0) })}</p>
      {picked !== current && (
        <button type="button" class="btn" onClick={() => void save()}>
          {t('settings.save_retention')}
        </button>
      )}
      {saved && <p role="status" class="fb-note">{t('settings.saved')}</p>}
    </fieldset>
  );
}
