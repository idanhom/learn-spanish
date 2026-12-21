/**
 * One session step by type: echo, reviews and probes through the trial loop; re-encounters (a grammar point shows
 * its explanation collapsed, then two of its items; episodes and dialogues use part 3b's runners); the unit check
 * or place-out; a listening scene; a unit activity; the close.
 */
import type { SessionRun } from '../../app/session';
import { unitById } from '../../app/state';
import { t } from '../../copy';
import { TrialLoop } from '../../exercises/TrialLoop';
import type { SessionStep } from '../../planner/types';
import { CarriersStep } from '../../story/runners';
import { SceneRunner } from '../../scene/SceneRunner';
import { CheckRunner } from './CheckRunner';
import { CloseStep } from './CloseStep';
import { GrammarIntro } from './GrammarIntro';
import { Registered } from './PendingStep';
import { SkipRunner } from './SkipRunner';
import { StepHeader } from './StepHeader';
import { UnitStep } from './UnitStep';

export interface StepViewProps {
  step: SessionStep;
  run: SessionRun;
  onDone: (completed: boolean) => void;
}

function Trials({ step, run, onDone, refId, check }: StepViewProps & { refId: string; check?: boolean }) {
  const queue = run.queue(step);
  if (!queue) {
    return (
      <button type="button" class="btn btn-primary" onClick={() => onDone(true)}>
        {t('common.continue')}
      </button>
    );
  }
  return <TrialLoop queue={queue} run={run} stepRef={refId} mode={{ check }} onDone={() => onDone(true)} />;
}

export function StepView(p: StepViewProps) {
  const { step, run, onDone } = p;
  switch (step.type) {
    case 'echo':
    case 'review':
      return (
        <section class="step">
          <StepHeader title={t(`session.names.${step.type}`)} />
          <Trials {...p} refId={step.type} />
        </section>
      );
    case 'probe':
      return (
        <section class="step">
          <StepHeader title={t('session.names.probe')} />
          <Trials {...p} refId={step.probe.ref} check />
        </section>
      );
    case 'reencounter':
      return (
        <section class="step">
          <StepHeader title={t('session.names.reencounter')} />
          {step.re.kind === 'grammar' ? (
            <>
              {step.grammar && (
                <GrammarIntro grammar={step.grammar} shown reencounter unit={unitById(step.re.unit)} onLookup={run.lookup(step.re.ref)} />
              )}
              <Trials {...p} refId={step.re.ref} />
            </>
          ) : (
            <Registered k={step.re.kind === 'episode' ? 'reencounter_episode' : 'reencounter_dialogue'} step={step} run={run} onDone={onDone} />
          )}
        </section>
      );
    case 'check':
      return (
        <section class="step">
          <StepHeader title={t('session.names.check')} />
          <CheckRunner step={step} run={run} onDone={onDone} />
        </section>
      );
    case 'skip':
      return (
        <section class="step">
          <SkipRunner step={step} run={run} />
        </section>
      );
    case 'scene':
      return (
        <section class="step">
          <StepHeader title={step.scene.title_en} />
          <SceneRunner step={step} run={run} onDone={onDone} />
        </section>
      );
    case 'listening':
      return (
        <section class="step">
          <StepHeader title={t('session.names.listening')} />
          <Registered k="listening" step={step} run={run} onDone={onDone} />
        </section>
      );
    case 'carriers':
      return (
        <section class="step">
          <StepHeader title={t('session.names.carriers')} />
          <CarriersStep step={step} run={run} onDone={onDone} />
        </section>
      );
    case 'unit':
      return <UnitStep step={step} run={run} onDone={onDone} />;
    case 'close':
      return <CloseStep step={step} run={run} />;
  }
}
