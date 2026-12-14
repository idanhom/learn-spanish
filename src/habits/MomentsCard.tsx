/**
 * The learner's moments with one next concrete action (MOT-24): a scene is never shown alone. S31: up to 3 moments
 * share one card, each with its own count, above one merged path where a step shared by several moments appears
 * once and says so. Once the path is longer than 6 rows, the steps in units not built yet fold away. Used on the
 * Plan page and after the moments offer; `MomentsLine` is the one-line count on Today and Me.
 */
import { clock, events, units } from '../app/state';
import { course } from '../content';
import { t } from '../copy';
import { schedulingDay } from '../core/day';
import { nextSession, unitProgress } from '../planner/progress';
import type { Step } from '../store/events';
import { mergedPath, visionMoments, type MergedPath, type MergedStep, type StepState } from './moments';
import { currentVisions, type Vision } from './onboarding';

const FOLD_AFTER = 6;
export const COURSE_ORDER: readonly string[] = course.stages.flatMap((s) => s.units);

/** The next concrete action: the next unit session by name, or undefined when none is open. */
export function nextStepTitle(): string | undefined {
  const us = units.value ?? [];
  const steps = events.value.filter((e): e is Step => e.type === 'step');
  const ns = nextSession(us, unitProgress(us, steps), schedulingDay(clock.now()));
  return ns ? `${ns.unit.title}: ${ns.title_en}` : undefined;
}

/** The merged path of the learner's current moments, or null when none is picked. */
export function currentPath(visions: readonly Vision[] = currentVisions(events.value)): MergedPath | null {
  if (!visions.length) return null;
  const us = units.value ?? [];
  return mergedPath(visionMoments(visions, course.moments, us), us, events.value, COURSE_ORDER);
}

const MARK: Record<StepState, string> = { done: '✓', first_success: '◐', not_yet: '○', later: '·' };
const STATE_KEY: Record<StepState, string> = {
  done: 'habits.vision_step_done', first_success: 'habits.vision_step_first', not_yet: 'habits.vision_step_not_yet', later: 'habits.vision_step_later',
};

function StepRow({ s, several }: { s: MergedStep; several: boolean }) {
  return (
    <li class={`vstep vstep-${s.state}`}>
      <span class="vstep-mark" aria-hidden="true">{MARK[s.state]}</span>
      <span>
        {s.step.text_en}
        {s.state === 'done' ? <span class="visually-hidden"> ({t(STATE_KEY[s.state])})</span> : s.state !== 'not_yet' && <span class="muted"> ({t(STATE_KEY[s.state])})</span>}
        {several && s.shared > 1 && <span class="muted vstep-shared"> {t('habits.vision_shared', { n: s.shared })}</span>}
      </span>
    </li>
  );
}

/** `showNext` false where the next lesson is named right above (the session summary). */
export function MomentsCard({ visions, next, showNext = true }: { visions: readonly Vision[]; next: string | undefined; showNext?: boolean }) {
  const path = currentPath(visions);
  if (!next || !path) return null;
  const several = path.moments.length > 1;
  const long = path.steps.length > FOLD_AFTER;
  const shown = long ? path.steps.filter((s) => s.state !== 'later') : path.steps;
  const folded = long ? path.steps.filter((s) => s.state === 'later') : [];
  return (
    <section class="card vision">
      <h2 class="h-small">{t(several ? 'habits.visions_title' : 'habits.vision_title')}</h2>
      <ul class="plain-list vision-scenes">
        {path.moments.map((m, i) => (
          <li key={`${i}${m.scene}`}>
            <span class="vision-scene">{m.scene}</span>{' '}
            <span class="muted">{t('habits.vision_scene_progress', { done: m.done, total: m.total })}</span>
          </li>
        ))}
      </ul>
      <p class="muted">{t('habits.vision_on_way')}</p>
      <ul class="plain-list vision-steps">
        {shown.map((s) => <StepRow key={s.step.cando} s={s} several={several} />)}
      </ul>
      {folded.length > 0 && (
        <details class="vision-later">
          <summary>{t('habits.vision_later_more', { n: folded.length })}</summary>
          <ul class="plain-list vision-steps">
            {folded.map((s) => <StepRow key={s.step.cando} s={s} several={several} />)}
          </ul>
        </details>
      )}
      {showNext && <p class="vision-next">{t('habits.vision_next', { title: next })}</p>}
    </section>
  );
}

/** One line on Today and Me once moments are picked: the overall count, linking to the Plan page (S31). */
export function MomentsLine() {
  const path = currentPath();
  if (!path) return null;
  return (
    <p class="moments-line">
      <a href="#/plan">{t(path.moments.length > 1 ? 'habits.moments_line' : 'habits.moments_line_one', { done: path.done, total: path.total })}</a>
    </p>
  );
}
