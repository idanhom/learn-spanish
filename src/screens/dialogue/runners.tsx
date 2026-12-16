/**
 * Dialogue step runners (registered with `registerStepRunner`): a `task` activity (the anchor's first run is the
 * attempt, a later one the repeat, SLA-18; the conversation of an errand step runs with its text hidden and its
 * card in reach, S42 and S43), a `pretask` (the model exchange with captions, then its items; the by-ear part of an
 * errand step has no exchange and runs its items alone), a dialogue re-encounter (at the highest open level,
 * MEM-12; an errand conversation only once, S44) and the unit check's can-do dialogue.
 */
import { useState } from 'preact/hooks';
import { registerStepRunner, type StepRunnerProps } from '../../app/step-registry';
import { events, unitById } from '../../app/state';
import { t } from '../../copy';
import { modelExchange, runSetup } from '../../dialogue';
import { TrialLoop } from '../../exercises/TrialLoop';
import { LinesPlayer } from '../../story/Lines';
import { CheckDialogue } from './CheckDialogue';
import { DialogueRunner } from './DialogueRunner';

function Missing({ onDone }: { onDone: (completed: boolean) => void }) {
  return (
    <div class="card">
      <p>{t('dialogue.not_found')}</p>
      <button type="button" class="btn btn-primary" onClick={() => onDone(false)}>
        {t('session.skip')}
      </button>
    </div>
  );
}

function TaskStep({ step, run, onDone }: StepRunnerProps) {
  const unit = step.type === 'unit' ? unitById(step.unit) : undefined;
  const r = step.type === 'unit' ? step.run : undefined;
  const [setup] = useState(() => (unit && r?.kind === 'task' && r.dialogue ? runSetup(unit, r.dialogue.id, 'task', events.value) : null));
  if (!unit || r?.kind !== 'task' || !r.dialogue || !setup) return <Missing onDone={onDone} />;
  const anchor = r.run === 'run' ? undefined : { task: unit.anchor_task, run: r.run };
  return (
    <DialogueRunner unit={unit} dialogue={r.dialogue} context="task" level={setup.level} unseen={setup.unseen} askName={setup.askName}
      anchor={anchor} errand={r.errand} run={run} onDone={(x) => onDone(x.completed)} />
  );
}

function PretaskStep({ step, run, onDone }: StepRunnerProps) {
  const unit = step.type === 'unit' ? unitById(step.unit) : undefined;
  const r = step.type === 'unit' ? step.run : undefined;
  const [phase, setPhase] = useState<'model' | 'items'>('model');
  const [ready, setReady] = useState(false);
  const [queue] = useState(() => run.queue(step));
  const [lines] = useState(() => (r?.kind === 'pretask' && r.dialogue
    ? modelExchange(r.dialogue, run.learnerName).lines.map((l) => ({ speaker: l.speaker, es: l.es, en: l.en ?? '' }))
    : []));
  if (!unit || r?.kind !== 'pretask') return <Missing onDone={onDone} />;
  const ref = step.type === 'unit' ? step.activity.id : '';
  const lookup = run.lookup(ref);
  if (phase === 'items' || !r.dialogue) {
    return queue ? <TrialLoop queue={queue} run={run} stepRef={ref} onDone={() => onDone(true)} /> : (
      <button type="button" class="btn btn-primary" onClick={() => onDone(true)}>
        {t('common.continue')}
      </button>
    );
  }
  const d = r.dialogue;
  return (
    <div class="story">
      <p class="label-tag">{t('dialogue.model_title')}</p>
      <p>{d.goal_en}</p>
      <LinesPlayer lines={lines} unit={unit} onLookup={lookup} scope={{ dialogue: d.id }} onFinished={() => setReady(true)} />
      <button type="button" class="btn btn-primary" disabled={!ready} onClick={() => setPhase('items')}>
        {t('common.continue')}
      </button>
    </div>
  );
}

function DialogueReencounter({ step, run, onDone }: StepRunnerProps) {
  const unit = step.type === 'reencounter' ? unitById(step.re.unit) : undefined;
  const d = step.type === 'reencounter' ? step.dialogue : undefined;
  const [setup] = useState(() => (unit && d ? runSetup(unit, d.id, 'rerun', events.value) : null));
  if (step.type !== 'reencounter' || !unit || !d || !setup) return <Missing onDone={onDone} />;
  return (
    <DialogueRunner unit={unit} dialogue={d} context="rerun" level={step.level ?? setup.level} unseen={false} askName={setup.askName}
      run={run} onDone={(x) => onDone(x.completed)} />
  );
}

function CheckDialogueStep({ step, run, onDone }: StepRunnerProps) {
  const unit = step.type === 'check' ? unitById(step.unit) : undefined;
  if (step.type !== 'check' || !unit) return <Missing onDone={onDone} />;
  return <CheckDialogue unit={unit} run={run} onDone={onDone} />;
}

export function registerDialogueRunners(): void {
  registerStepRunner('task', TaskStep);
  registerStepRunner('pretask', PretaskStep);
  registerStepRunner('reencounter_dialogue', DialogueReencounter);
  registerStepRunner('check_dialogue', CheckDialogueStep);
}
