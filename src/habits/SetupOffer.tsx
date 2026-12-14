/**
 * Setup after the first success (S32), at a session's end, one offer at a time and each a single line until tapped:
 * after the first lesson the daily minutes, weekly target and if-then plan (MOT-16, MOT-10); after the second the
 * moments (MOT-24, S31). "Not now" is always there; how the learner answered lives in the UI preferences, and
 * `setupOffer` decides when an offer rests.
 */
import { useState } from 'preact/hooks';
import { readPrefs, writePrefs } from '../app/prefs';
import { append, clock, events } from '../app/state';
import { DAILY_MINUTES_CHOICES, DAILY_MINUTES_DEFAULT, WEEKLY_TARGET_MAX, WEEKLY_TARGET_MIN } from '../config';
import { course } from '../content';
import { t } from '../copy';
import { MomentPicker } from './MomentPicker';
import { MomentsCard, nextStepTitle } from './MomentsCard';
import { currentVisions, notNow, setupOffer, type SetupKind } from './onboarding';
import { PlanForm } from './PlanForm';
import { latestSettings } from './ring';

function record(kind: SetupKind, how: 'done' | 'not_now'): void {
  const offers = readPrefs().offers ?? {};
  const next = how === 'done' ? { ...offers[kind], done: true } : notNow(offers[kind], clock.now());
  writePrefs({ offers: { ...offers, [kind]: next } });
}

/** Daily minutes and weekly target, picked with one tap each; Continue writes them (defaults write nothing). */
function TimeChoice({ onDone }: { onDone: () => void }) {
  const s = latestSettings(events.value);
  const [minutes, setMinutes] = useState<number>(s.dailyMinutes ?? DAILY_MINUTES_DEFAULT);
  const [target, setTarget] = useState<number>(s.weeklyTarget);
  const targets = Array.from({ length: WEEKLY_TARGET_MAX - WEEKLY_TARGET_MIN + 1 }, (_, i) => WEEKLY_TARGET_MIN + i);
  const save = async () => {
    const e: { type: 'settings'; dailyMinutes?: number; weeklyTarget?: number } = { type: 'settings' };
    if (minutes !== (s.dailyMinutes ?? DAILY_MINUTES_DEFAULT)) e.dailyMinutes = minutes;
    if (target !== s.weeklyTarget) e.weeklyTarget = target;
    if (e.dailyMinutes !== undefined || e.weeklyTarget !== undefined) await append(e);
    onDone();
  };
  return (
    <form class="setup-time" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <fieldset>
        <legend>{t('habits.minutes_legend')}</legend>
        <div class="btn-row">
          {DAILY_MINUTES_CHOICES.map((n) => (
            <button key={n} type="button" class="btn btn-small" aria-pressed={minutes === n} onClick={() => setMinutes(n)}>
              {t('habits.minutes_n', { n })}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('habits.target_legend')}</legend>
        <div class="btn-row">
          {targets.map((n) => (
            <button key={n} type="button" class="btn btn-small" aria-pressed={target === n} onClick={() => setTarget(n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <p class="muted">{t('habits.time_note', { n: minutes })}</p>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary">{t('habits.setup_continue')}</button>
      </div>
    </form>
  );
}

export function SetupOffer() {
  const [kind] = useState(() => setupOffer(events.value, clock.now(), readPrefs().offers ?? {}, (course.moments?.length ?? 0) > 0));
  const [stage, setStage] = useState<'offer' | 'time' | 'plan' | 'moments' | 'saved' | 'closed'>('offer');
  if (!kind || stage === 'closed') return null;
  if (stage === 'saved') return <MomentsCard visions={currentVisions(events.value)} next={nextStepTitle()} showNext={false} />;
  const later = () => {
    record(kind, 'not_now');
    setStage('closed');
  };
  const done = () => {
    record(kind, 'done');
    setStage(kind === 'moments' ? 'saved' : 'closed');
  };
  return (
    <section class="card setup-offer">
      {stage === 'offer' && (
        <>
          <p>{t(kind === 'time' ? 'habits.offer_time' : 'habits.offer_moments')}</p>
          <div class="btn-row">
            <button type="button" class="btn" onClick={() => setStage(kind === 'time' ? 'time' : 'moments')}>
              {t(kind === 'time' ? 'habits.offer_time_go' : 'habits.offer_moments_go')}
            </button>
            <button type="button" class="btn btn-quiet" onClick={later}>
              {t('habits.not_now')}
            </button>
          </div>
        </>
      )}
      {stage === 'time' && (
        <>
          <h2 class="h-small">{t('habits.time_title')}</h2>
          <TimeChoice onDone={() => setStage('plan')} />
        </>
      )}
      {stage === 'plan' && (
        <>
          <h2 class="h-small">{t('habits.plan_offer_title')}</h2>
          <p>{t('habits.plan_offer_help')}</p>
          <PlanForm initial={{}} withObstacle={false} onDone={done} />
        </>
      )}
      {stage === 'moments' && (
        <>
          <h2 class="h-small">{t('habits.moments_title')}</h2>
          <p>{t('habits.moments_help')}</p>
          <MomentPicker saveLabel={t('habits.vision_save')} secondaryLabel={t('habits.not_now')} onSaved={done} onSecondary={later} />
        </>
      )}
    </section>
  );
}
