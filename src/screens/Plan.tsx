/**
 * `#/plan` (MOT-10 to MOT-12, MOT-09, S33: every goal in one place): the moments, the weekly target and daily minutes,
 * the if-then and obstacle plans, the planned days and time, and the reminder
 * as a downloaded `.ics` file quoting the plan, the only reminder the app offers (no push, no server). Reached from a
 * fresh-start offer too, which re-picks the weekly target and the plan; history and scheduling stay untouched.
 */
import { useState } from 'preact/hooks';
import { append, clock, events } from '../app/state';
import { DAILY_MINUTES_DEFAULT, REMINDER_TIME_DEFAULT } from '../config';
import { t } from '../copy';
import { icsReminder } from '../habits/ics';
import { course } from '../content';
import { MomentPicker } from '../habits/MomentPicker';
import { currentVisions } from '../habits/onboarding';
import { currentPlan } from '../habits/plans';
import { MomentsCard, nextStepTitle } from '../habits/MomentsCard';
import { PlanForm } from '../habits/PlanForm';
import { latestSettings } from '../habits/ring';
import { TargetPicker } from '../habits/TargetPicker';
import { downloadText } from '../ui/save';

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function PlanScreen() {
  const evs = events.value;
  const plan = currentPlan(evs);
  const s = latestSettings(evs);
  const [days, setDays] = useState<number[]>(s.planDays ?? [1, 2, 3, 4, 5]);
  const [time, setTime] = useState(s.reminderTime ?? REMINDER_TIME_DEFAULT);
  const [savedDays, setSavedDays] = useState(false);
  const fresh = location.hash.includes('fresh=');
  const visions = currentVisions(evs);
  const [picking, setPicking] = useState(false);

  const toggle = (d: number) => {
    setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort());
    setSavedDays(false);
  };
  const saveDays = async () => {
    await append({ type: 'settings', planDays: days, reminderTime: time });
    setSavedDays(true);
  };
  const download = () => {
    const p = currentPlan(events.value).ifThen;
    const description = p ? t('habits.ics_plan', { cue: p.cue, place: p.place, action: p.action }) : t('habits.ics_default');
    const text = icsReminder({
      days, time, now: clock.now(), uid: `reminder-${clock.now()}`, summary: t('habits.ics_summary'), description,
      minutes: s.dailyMinutes ?? DAILY_MINUTES_DEFAULT,
    });
    downloadText('learn-spanish-reminder.ics', text, 'text/calendar');
  };

  return (
    <section class="page">
      <h1>{t('habits.plan_title')}</h1>
      {fresh && <p class="note-block">{t('habits.fresh_intro')}</p>}
      <MomentsCard visions={visions} next={nextStepTitle()} />
      {picking ? (
        <MomentPicker saveLabel={t('habits.vision_save')} secondaryLabel={t('habits.vision_cancel')} initial={visions} allowEmpty
          onSaved={() => setPicking(false)} onSecondary={() => setPicking(false)} />
      ) : (
        (course.moments?.length ?? 0) > 0 && (
          <p>
            <button type="button" class="btn" onClick={() => setPicking(true)}>
              {t(visions.length ? 'habits.vision_change' : 'habits.vision_pick')}
            </button>
          </p>
        )
      )}
      <h2>{t('habits.time_title')}</h2>
      <TargetPicker />
      <h2>{t('habits.plan_offer_title')}</h2>
      <PlanForm initial={plan} />
      <h2>{t('habits.days_title')}</h2>
      <fieldset class="day-picks">
        <legend>{t('habits.days_legend')}</legend>
        {DAY_KEYS.map((k, i) => (
          <label key={k} class="check">
            <input type="checkbox" checked={days.includes(i + 1)} onChange={() => toggle(i + 1)} /> {t(`habits.days.${k}`)}
          </label>
        ))}
      </fieldset>
      <p class="field">
        <label for="plan-time">{t('habits.time')}</label>
        <input id="plan-time" class="text-input" type="time" value={time} onInput={(e) => { setTime((e.target as HTMLInputElement).value); setSavedDays(false); }} />
      </p>
      <div class="btn-row">
        <button type="button" class="btn" disabled={!days.length} onClick={() => void saveDays()}>
          {t('habits.save_days')}
        </button>
        <button type="button" class="btn btn-primary" disabled={!days.length} onClick={download}>
          {t('habits.ics_download')}
        </button>
      </div>
      {savedDays && <p role="status" class="fb-note">{t('habits.days_saved')}</p>}
      <p class="muted">{t('habits.ics_help')}</p>
    </section>
  );
}
