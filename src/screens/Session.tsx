/**
 * `#/session`: the running session, one step at a time, with the planner's neutral notes at the start (a held
 * release, welcome back). Without a running session it returns to Today.
 */
import { useEffect } from 'preact/hooks';
import { go } from '../app/router';
import { currentRun } from '../app/session';
import { t } from '../copy';
import { announce } from '../ui/StatusRegion';
import { StepView } from './session/StepView';

export function SessionScreen() {
  const run = currentRun.value;
  const i = run?.index.value ?? 0;
  const total = run?.session.steps.length ?? 0;
  useEffect(() => {
    if (!run) go('#/today');
  }, [run]);
  useEffect(() => {
    // The shell's live region names each new step for screen readers (ARC-28).
    if (run && i > 0) announce(t('session.step_of', { n: Math.min(i + 1, total), total }));
  }, [i]);
  if (!run) return null;
  const step = run.session.steps[i];
  return (
    <div class="session">
      <p class="muted step-count">{t('session.step_of', { n: Math.min(i + 1, total), total })}</p>
      {i === 0 && run.session.notes.map((n) => (
        <p key={n} class="note-block">
          {t(`planner.${n}`)}
        </p>
      ))}
      {total <= 1 && i === 0 && <p>{t('session.empty')}</p>}
      {step && <StepView key={i} step={step} run={run} onDone={(c) => void run.finishStep(c)} />}
    </div>
  );
}
