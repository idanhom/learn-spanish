/**
 * The learner's moment with one next concrete action (MOT-24): the scene is never shown alone. A preset moment (S27)
 * shows its path through the course and how many steps are done; an older scene with hand-picked can-dos shows
 * those can-dos. Used on the welcome's last screen and on `#/plan`.
 */
import { clock, events, units } from '../app/state';
import { course } from '../content';
import { t } from '../copy';
import { schedulingDay } from '../core/day';
import { nextSession, unitProgress } from '../planner/progress';
import type { Step } from '../store/events';
import { findMoment, momentPath, type StepState } from './moments';
import type { Vision } from './onboarding';

/** The next concrete action: the next unit session by name, or undefined when none is open. */
export function nextStepTitle(): string | undefined {
  const us = units.value ?? [];
  const steps = events.value.filter((e): e is Step => e.type === 'step');
  const ns = nextSession(us, unitProgress(us, steps), schedulingDay(clock.now()));
  return ns ? `${ns.unit.title}: ${ns.title_en}` : undefined;
}

export function candoText(id: string): string {
  for (const u of units.value ?? []) {
    const c = u.cando.find((x) => x.id === id);
    if (c) return c.text_en;
  }
  return id;
}

const MARK: Record<StepState, string> = { done: '✓', first_success: '◐', not_yet: '○', later: '·' };
const STATE_KEY: Record<StepState, string> = {
  done: 'habits.vision_step_done', first_success: 'habits.vision_step_first', not_yet: 'habits.vision_step_not_yet', later: 'habits.vision_step_later',
};

export function VisionCard({ vision, next }: { vision: Vision; next: string | undefined }) {
  if (!next) return null;
  const moment = findMoment(course.moments, vision.moment);
  const path = moment ? momentPath(moment, units.value ?? [], events.value) : undefined;
  return (
    <section class="card vision">
      <h2 class="h-small">{t('habits.vision_title')}</h2>
      <p class="vision-scene">{vision.scene}</p>
      {path ? (
        <>
          <p class="muted">{t('habits.vision_progress', { done: path.done, total: path.total })}</p>
          <ul class="plain-list vision-steps">
            {path.steps.map(({ step, state }) => (
              <li key={step.cando} class={`vstep vstep-${state}`}>
                <span class="vstep-mark" aria-hidden="true">{MARK[state]}</span>
                <span>
                  {step.text_en}
                  {state === 'done' ? <span class="visually-hidden"> ({t(STATE_KEY[state])})</span> : state !== 'not_yet' && <span class="muted"> ({t(STATE_KEY[state])})</span>}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p class="muted">{t('habits.vision_on_way')}</p>
          <ul class="plain-list vision-candos">
            {vision.candos.map((id) => (
              <li key={id}>{candoText(id)}</li>
            ))}
          </ul>
        </>
      )}
      <p class="vision-next">{t('habits.vision_next', { title: next })}</p>
    </section>
  );
}
