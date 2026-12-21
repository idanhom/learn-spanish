/**
 * Unit check and place-out (mechanics "Unit check, place-out and delayed checks"; ASM-13, APP-18): the check items
 * with captions off and natural speed (first-attempt accuracy is the score; the feedback ladder still runs), then
 * the free response. A check then runs its can-do dialogue (part 3b's runner); a place-out is scored here and, at
 * 90% or more, writes the planner's place-out events. Before the learner's first unit check, one line says that
 * mistakes are expected and what happens to them (VOI-09).
 */
import { useState } from 'preact/hooks';
import type { SessionRun } from '../../app/session';
import { events, unitById } from '../../app/state';
import { t } from '../../copy';
import { TrialLoop } from '../../exercises/TrialLoop';
import { placeOutEvents, placeOutScore } from '../../planner/placeout';
import { isFirstCheck } from '../../planner/progress';
import { Queue } from '../../planner/queue';
import { itemTrial } from '../../planner/trials';
import type { SessionStep } from '../../planner/types';
import type { Review } from '../../store/events';
import { Registered } from './PendingStep';

type CheckStep = Extract<SessionStep, { type: 'check' }>;
type Phase = 'items' | 'free' | 'dialogue' | 'result';

export function CheckRunner({ step, run, onDone }: { step: CheckStep; run: SessionRun; onDone: (completed: boolean) => void }) {
  const context = step.placeout ? 'placeout' : 'check';
  // The phase, the free-response queue and the result live on the run, so a check left part-way resumes where it was
  // and no item is graded twice (a place-out is scored from this session's reviews).
  const kept = run.keep(step, 'check', () => ({
    phase: 'items' as Phase,
    passed: false,
    first: !step.placeout && isFirstCheck(events.value),
    free: new Queue(step.free.map((item, i) => itemTrial(item, { unit: step.unit, cat: run.ctx.cat, unlocks: run.ctx.unlocks, context, key: `free:${item.id}#${i}` }))),
  }));
  const [phase, setPhaseState] = useState<Phase>(kept.phase);
  const [passed, setPassedState] = useState(kept.passed);
  const setPhase = (p: Phase) => {
    kept.phase = p;
    setPhaseState(p);
  };
  const setPassed = (p: boolean) => {
    kept.passed = p;
    setPassedState(p);
  };
  const first = kept.first;
  const items = run.queue(step);
  const free = kept.free;

  const afterFree = async () => {
    if (!step.placeout) return setPhase('dialogue');
    const unit = unitById(step.unit);
    const reviews = events.value.filter((e): e is Review => e.type === 'review' && e.session === run.id);
    const ratings = new Map(events.value.flatMap((e) => (e.type === 'override' ? [[e.review, e.rating] as const] : [])));
    const score = unit ? placeOutScore(unit, reviews, ratings) : null;
    if (unit && score?.pass) {
      await run.writeAll(placeOutEvents(unit));
      setPassed(true);
    }
    setPhase('result');
  };

  const mode = { check: true, hideText: true };
  const note = first && phase === 'items' && <p class="note-block">{t('unit.check_mistakes')}</p>;
  if (phase === 'items' && items) {
    return (
      <>
        {note}
        <TrialLoop queue={items} run={run} mode={mode} stepRef={step.unit} onDone={() => setPhase('free')} />
      </>
    );
  }
  if (phase === 'items' || phase === 'free') {
    return (
      <>
        {note}
        <TrialLoop key="free" queue={free} run={run} mode={mode} stepRef={step.unit} onDone={() => void afterFree()} />
      </>
    );
  }
  if (phase === 'dialogue') return <Registered k="check_dialogue" step={step} run={run} onDone={onDone} />;
  return (
    <div class="card">
      <p>{t(passed ? 'planner.placeout_pass' : 'planner.placeout_fail')}</p>
      <button type="button" class="btn btn-primary" onClick={() => onDone(passed)}>
        {t('common.continue')}
      </button>
    </div>
  );
}
