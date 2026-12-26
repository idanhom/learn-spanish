/**
 * `#/session`: the running session, one step at a time, with the planner's neutral notes at the start (a held
 * release, welcome back). Without a running session it returns to Today.
 */
import { useEffect } from 'preact/hooks';
import { go } from '../app/router';
import { currentRun } from '../app/session';
import { t } from '../copy';
import type { SessionStep } from '../planner/types';
import { announce } from '../ui/StatusRegion';
import { CloseStep } from './session/CloseStep';
import { StepView } from './session/StepView';

/** Steps that count in "Step n of N": not the close, and not the story's extra words, which join mid-session. */
const counts = (s: SessionStep) => s.type !== 'close' && s.type !== 'carriers';

export function SessionScreen() {
  const run = currentRun.value;
  const i = run?.index.value ?? 0;
  const steps = run?.session.steps ?? [];
  const counted = steps.filter(counts);
  const step = steps[i];
  const n = step && counts(step) ? counted.indexOf(step) + 1 : 0;
  const total = counted.length;
  useEffect(() => {
    if (!run) go('#/today');
  }, [run]);
  useEffect(() => {
    // The shell's live region names each new step for screen readers (ARC-28).
    if (run && i > 0 && n > 0) announce(t('session.step_of', { n, total }));
  }, [i]);
  if (!run) return null;
  // S74: a clean stop between two steps of a long lesson; the rest comes next time, or now with "Go on".
  if (run.rest.value) return <div class="session"><CloseStep step={{ type: 'close', lastOfUnit: false }} run={run} rest /></div>;
  return (
    <div class="session">
      {n > 0 && total > 1 && <p class="muted step-count">{t('session.step_of', { n, total })}</p>}
      {i === 0 && run.session.notes.map((n) => (
        <p key={n} class="note-block">
          {t(`planner.${n}`)}
        </p>
      ))}
      {steps.length <= 1 && i === 0 && <p>{t('session.empty')}</p>}
      {step && <StepView key={`${run.id}:${i}`} step={step} run={run} onDone={(c) => void run.finishStep(c)} />}
    </div>
  );
}
