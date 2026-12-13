/**
 * Weekly target (1 to 7 active days, default 5) and daily minutes (MOT-06, MOT-16): one tap to pick, and a raise
 * asks for confirmation first, so a target never goes up by accident. Lowering takes effect at once. Writes a
 * `settings` event; scheduling and history are untouched.
 */
import { useState } from 'preact/hooks';
import { append, events } from '../app/state';
import { DAILY_MINUTES_CHOICES, DAILY_MINUTES_DEFAULT, WEEKLY_TARGET_MAX, WEEKLY_TARGET_MIN } from '../config';
import { t } from '../copy';
import { latestSettings } from './ring';

type Kind = 'weeklyTarget' | 'dailyMinutes';

export function TargetPicker() {
  const s = latestSettings(events.value);
  const current: Record<Kind, number> = { weeklyTarget: s.weeklyTarget, dailyMinutes: s.dailyMinutes ?? DAILY_MINUTES_DEFAULT };
  const [pending, setPending] = useState<{ kind: Kind; value: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const apply = async (kind: Kind, value: number) => {
    await append({ type: 'settings', [kind]: value } as { type: 'settings'; weeklyTarget?: number; dailyMinutes?: number });
    setPending(null);
    setNote(t(kind === 'weeklyTarget' ? 'habits.target_saved' : 'habits.minutes_saved', { n: value }));
  };
  const pick = (kind: Kind, value: number) => {
    if (value === current[kind]) return;
    if (value > current[kind]) setPending({ kind, value });
    else void apply(kind, value);
  };
  const targets = Array.from({ length: WEEKLY_TARGET_MAX - WEEKLY_TARGET_MIN + 1 }, (_, i) => WEEKLY_TARGET_MIN + i);

  return (
    <div class="target-picker">
      <fieldset>
        <legend>{t('habits.target_legend')}</legend>
        <div class="btn-row">
          {targets.map((n) => (
            <button key={n} type="button" class="btn btn-small" aria-pressed={current.weeklyTarget === n} onClick={() => pick('weeklyTarget', n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('habits.minutes_legend')}</legend>
        <div class="btn-row">
          {DAILY_MINUTES_CHOICES.map((n) => (
            <button key={n} type="button" class="btn btn-small" aria-pressed={current.dailyMinutes === n} onClick={() => pick('dailyMinutes', n)}>
              {t('habits.minutes_n', { n })}
            </button>
          ))}
        </div>
      </fieldset>
      {pending && (
        <div class="card confirm" role="group" aria-label={t('habits.raise_title')}>
          <p>
            {t(pending.kind === 'weeklyTarget' ? 'habits.raise_target' : 'habits.raise_minutes', { from: current[pending.kind], to: pending.value })}
          </p>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" onClick={() => void apply(pending.kind, pending.value)}>
              {t('habits.raise_yes')}
            </button>
            <button type="button" class="btn" onClick={() => setPending(null)}>
              {t('habits.raise_no', { n: current[pending.kind] })}
            </button>
          </div>
        </div>
      )}
      {note && <p role="status" class="fb-note">{note}</p>}
    </div>
  );
}
