/**
 * Story step runners for the session (registered with `registerStepRunner`): the unit's `episode` step, a `replay`
 * activity (its listed scenes, with captions and glosses), the minimum session's `listening` scene, and an episode
 * re-encounter (scenes again, no prediction, no questions; MEM-12). Also the end-of-session carriers step (GAM-11).
 */
import { useEffect, useState } from 'preact/hooks';
import type { SessionRun } from '../app/session';
import { registerStepRunner, type StepRunnerProps } from '../app/step-registry';
import { clock, events, unitById, units } from '../app/state';
import { t } from '../copy';
import { TrialLoop } from '../exercises/TrialLoop';
import { carrierTrials, planContext, Queue } from '../planner';
import type { SessionStep } from '../planner/types';
import { StoryPlayer } from './StoryPlayer';

function Missing({ onDone }: { onDone: (completed: boolean) => void }) {
  return (
    <div class="card">
      <p>{t('story.not_found')}</p>
      <button type="button" class="btn btn-primary" onClick={() => onDone(false)}>
        {t('session.skip')}
      </button>
    </div>
  );
}

function EpisodeStep({ step, run, onDone }: StepRunnerProps) {
  if (step.type !== 'unit') return <Missing onDone={onDone} />;
  const unit = unitById(step.unit);
  if (!unit) return <Missing onDone={onDone} />;
  const r = step.run;
  if (r.kind === 'replay') {
    return <StoryPlayer unit={unit} mode="replay" scenes={r.scenes.map((s) => s.id)} run={run} stepRef={step.activity.id} onDone={onDone} />;
  }
  return <StoryPlayer unit={unit} mode="episode" run={run} step={step} stepRef={step.activity.id} onDone={onDone} />;
}

function ListeningStep({ step, run, onDone }: StepRunnerProps) {
  const unit = step.type === 'listening' ? unitById(step.unit) : undefined;
  if (step.type !== 'listening' || !unit) return <Missing onDone={onDone} />;
  return <StoryPlayer unit={unit} mode="listening" scenes={[step.scene.id]} run={run} stepRef={step.episode} onDone={onDone} />;
}

function EpisodeReencounter({ step, run, onDone }: StepRunnerProps) {
  const unit = step.type === 'reencounter' ? unitById(step.re.unit) : undefined;
  if (step.type !== 'reencounter' || !unit) return <Missing onDone={onDone} />;
  return <StoryPlayer unit={unit} mode="reencounter" run={run} stepRef={step.re.ref} onDone={onDone} />;
}

type CarriersStepT = Extract<SessionStep, { type: 'carriers' }>;

/** GAM-11: the carriers' recognition cards as retrieval trials, built when the step runs (after the words step). */
export function CarriersStep({ step, run, onDone }: { step: CarriersStepT; run: SessionRun; onDone: (completed: boolean) => void }) {
  const [queue] = useState(() => {
    const ctx = planContext({ now: clock.now(), events: events.value, units: units.value ?? [] });
    const trials = carrierTrials(step.carriers, ctx, 'review');
    return trials.length ? new Queue(trials, { firstAttempts: ctx.h.firstAttempts, before: run.families }) : null;
  });
  useEffect(() => {
    if (!queue) onDone(true);
  }, []);
  if (!queue) return null;
  return (
    <>
      <p class="muted">{t('story.carriers_step')}</p>
      <TrialLoop queue={queue} run={run} stepRef={step.episode} onDone={() => onDone(true)} />
    </>
  );
}

export function registerStoryRunners(): void {
  registerStepRunner('episode', EpisodeStep);
  registerStepRunner('replay', EpisodeStep);
  registerStepRunner('listening', ListeningStep);
  registerStepRunner('reencounter_episode', EpisodeReencounter);
}
