/**
 * The if-then plan with its three slots, an existing daily cue, a place and a minimal action (MOT-10), and the
 * obstacle plan (MOT-11). Saving writes a `plan` event (a personal entry). The form asks; it never obliges, and
 * "Not now" is always there.
 */
import { useState } from 'preact/hooks';
import { append } from '../app/state';
import { t } from '../copy';
import { planEvent, type PlanState } from './plans';

function Field({ id, label, hint, value, onInput }: { id: string; label: string; hint: string; value: string; onInput: (v: string) => void }) {
  return (
    <p class="field">
      <label for={id}>{label}</label>
      <input id={id} class="text-input" type="text" value={value} placeholder={hint} autocomplete="off" onInput={(e) => onInput((e.target as HTMLInputElement).value)} />
    </p>
  );
}

export function PlanForm({ initial, withObstacle = true, onDone }: { initial: PlanState; withObstacle?: boolean; onDone?: (saved: boolean) => void }) {
  const [cue, setCue] = useState(initial.ifThen?.cue ?? '');
  const [place, setPlace] = useState(initial.ifThen?.place ?? '');
  const [action, setAction] = useState(initial.ifThen?.action ?? '');
  const [obstacle, setObstacle] = useState(initial.obstacle?.obstacle ?? '');
  const [response, setResponse] = useState(initial.obstacle?.response ?? '');
  const [saved, setSaved] = useState(false);
  const ready = [cue, place, action].every((x) => x.trim());
  const save = async () => {
    if (!ready) return;
    await append(planEvent({ ifThen: { cue, place, action }, obstacle: { obstacle, response } }));
    setSaved(true);
    onDone?.(true);
  };
  return (
    <form class="plan-form" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <fieldset>
        <legend>{t('habits.plan_legend')}</legend>
        <Field id="plan-cue" label={t('habits.cue')} hint={t('habits.cue_hint')} value={cue} onInput={setCue} />
        <Field id="plan-place" label={t('habits.place')} hint={t('habits.place_hint')} value={place} onInput={setPlace} />
        <Field id="plan-action" label={t('habits.action')} hint={t('habits.action_hint')} value={action} onInput={setAction} />
      </fieldset>
      {withObstacle && (
        <fieldset>
          <legend>{t('habits.obstacle_legend')}</legend>
          <Field id="plan-obstacle" label={t('habits.obstacle')} hint={t('habits.obstacle_hint')} value={obstacle} onInput={setObstacle} />
          <Field id="plan-response" label={t('habits.response')} hint={t('habits.response_hint')} value={response} onInput={setResponse} />
        </fieldset>
      )}
      <div class="btn-row">
        <button type="submit" class="btn btn-primary" disabled={!ready || saved}>
          {t('habits.save_plan')}
        </button>
        {onDone && !saved && (
          <button type="button" class="btn btn-quiet" onClick={() => onDone(false)}>
            {t('habits.not_now')}
          </button>
        )}
      </div>
      {saved && <p role="status" class="fb-note">{t('habits.plan_saved')}</p>}
    </form>
  );
}

/** The plan in one line, as on the home screen until edited (MOT-10). */
export function PlanLine({ plan }: { plan: PlanState }) {
  if (!plan.ifThen) return null;
  return (
    <section class="card plan-line">
      <p>{t('habits.plan_line', { cue: plan.ifThen.cue, place: plan.ifThen.place, action: plan.ifThen.action })}</p>
      {plan.obstacle && <p class="muted">{t('habits.obstacle_line', { obstacle: plan.obstacle.obstacle, response: plan.obstacle.response })}</p>}
      <a class="link-tap" href="#/plan">{t('habits.edit_plan')}</a>
    </section>
  );
}
