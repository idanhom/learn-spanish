/**
 * The trial loop (mechanics "The trial loop", checklist item 5). Takes trials from the planner's Queue, renders
 * each with its renderer, shows feedback in the status panel, commits the review before the next trial renders
 * (ARC-06), records the outcome in the queue (MEM-09 re-queues, MEM-11 stop after 3 recalls) and ends when the
 * queue is done. The queue never ends a step on a failed trial when a spacer exists (SLA-11, MOT-22). Corrections
 * follow the learner's feedback style (VOI-20); an earned-achievement line is added at most once per 10 trials,
 * on recall items only (VOI-06). Above every exercise one line says what to do (S53, ./task.ts); a new trial starts
 * with that line in view.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { rate } from '../audio/player';
import { t } from '../copy';
import type { Queue } from '../planner';
import type { Trial } from '../planner/types';
import { overrideRating, isCorrect } from '../scheduler/grades';
import type { SessionRun } from '../app/session';
import { append, clock, events, lexicon, unitById } from '../app/state';
import { achievement, writesSpanish } from './achievement';
import { Actions } from './Actions';
import { activeTrial } from './active';
import { feedbackStyle } from './style';
import { compose } from './voice';
import type { FeedbackView, Settle, TrialApi, TrialEnv } from './api';
import { TaskLine } from '../ui/TaskLine';
import { TrialRenderer } from './dispatch';
import { FeedbackPanel } from './FeedbackPanel';
import { reviewInput, reviewItem } from './review';
import { taskOf } from './task';

export interface LoopMode {
  /** Captions hidden for the whole step (sound steps, LIS-24; checks, S13) */
  hideText?: boolean | undefined;
  /** Unit check or place-out: natural speed only */
  check?: boolean | undefined;
  /** One attempt, "I don't know", no praise and no "Too easy" (the skip-ahead test, S45) */
  single?: boolean | undefined;
  /** Fluency round (SLA-03) */
  round?: 1 | 2 | undefined;
  /** Inside a scene: the task line reads "Your turn", like every other beat that asks something (S75) */
  turn?: boolean | undefined;
}

interface Settled {
  id: Promise<string | null>;
  correct: boolean;
  attempts: 1 | 2;
  typedWrong: boolean;
  canEasy: boolean;
  answer?: string | undefined;
}

export interface TrialLoopProps {
  queue: Queue;
  run: SessionRun;
  mode?: LoopMode | undefined;
  /** The step's activity or reference id (exposure `ref`) */
  stepRef: string;
  onDone: () => void;
}

export function TrialLoop({ queue, run, mode = {}, stepRef, onDone }: TrialLoopProps) {
  // A run that was left mid-step shows the same trial again on resume, then draws on from the kept queue.
  const [trial, setTrial] = useState<Trial | null>(() => run.trialOnScreen(queue) ?? queue.next());
  const [fb, setFb] = useState<FeedbackView | null>(null);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [why, setWhy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [praise, setPraise] = useState<string | null>(null);
  const writes = useRef<Promise<unknown>[]>([]);
  const started = useRef(clock.now());
  const shown = useRef<FeedbackView | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    activeTrial.value = trial;
    run.holdTrial(queue, trial);
    if (!trial) return onDone();
    // The first trial of a step opens under the step's title; the next ones bring their task line back into view.
    if (opened.current) box.current?.scrollIntoView({ block: 'start' });
    opened.current = true;
  }, [trial]);
  useEffect(() => () => {
    activeTrial.value = null;
  }, []);
  if (!trial) return null;

  const task = taskOf(trial);
  const unit = unitById(trial.unit);
  const rotation = run.rotation.get(reviewItem(trial)) ?? run.rotation.get(trial.family) ?? 0;
  const env: TrialEnv = {
    unit, lexicon: lexicon.value, rotation, slow: !mode.check, hideText: mode.hideText === true, check: mode.check === true,
    single: mode.single === true,
    learnerName: run.learnerName, seed: run.seed, stepRef, seen: run.seen, events: events.value, round: mode.round,
    style: feedbackStyle.value,
  };
  const effRate = () => (env.slow ? rate.value : 1);
  const track = <T,>(p: Promise<T>): Promise<T> => {
    writes.current.push(p);
    return p;
  };
  const writeReview = (s: Settle): Promise<string | null> => {
    const input = reviewInput(trial, { ...s, ms: clock.now() - started.current, rate: effRate() }, run.id);
    const item = input.type === 'review' ? input.item : trial.family;
    run.rotation.set(item, (run.rotation.get(item) ?? 0) + 1);
    run.answered += 1;
    return track(append(input).then((r) => r?.event.id ?? null));
  };
  const earned = (s: Settle) => {
    const format = s.format ?? (trial.format === 'recall' ? 'recall' : 'recognition');
    const form = shown.current?.spanish ?? s.answer;
    const a = achievement({
      style: env.style, format, writes: writesSpanish(trial), item: s.item ?? reviewItem(trial), targets: trial.targets, rating: s.rating, attempts: s.attempts, hinted: s.hinted,
      events: env.events, trial: run.answered, lastAt: run.praisedAt,
    });
    if (!a || !form) return;
    run.praisedAt = run.answered;
    setPraise(t(`feedback.achievement.${a}`, { form }));
  };
  const feedback = (v: FeedbackView | null) => {
    shown.current = v;
    setFb(v);
  };
  const api: TrialApi = {
    trial, env, feedback,
    say: (i) => feedback(compose(i, env.style)),
    settle(s) {
      const correct = isCorrect(s.rating);
      if (!env.single) earned(s);
      run.settleTrial(queue, { correct, firstAttempt: correct && s.attempts === 1 });
      setSettled({ id: writeReview(s), correct, attempts: s.attempts, typedWrong: s.typed === true && !correct, canEasy: correct && !env.single, answer: s.answer });
    },
    review: writeReview,
    finish(o) {
      const correct = o?.correct ?? true;
      run.settleTrial(queue, { correct, firstAttempt: correct });
      setSettled({ id: Promise.resolve(null), correct, attempts: 1, typedWrong: false, canEasy: false });
    },
    write: (e) => track(run.write(e).then(() => undefined)),
    rate: effRate,
    lookup(items, token) {
      void api.write({ type: 'exposure', items, source: 'lookup', ref: reviewItem(trial), token });
    },
  };

  const next = async () => {
    if (!settled || busy) return;
    setBusy(true);
    await Promise.all(writes.current);
    writes.current = [];
    queue.record(trial.key, { correct: settled.correct, firstAttempt: settled.correct && settled.attempts === 1 });
    run.families.push(trial.family);
    feedback(null);
    setSettled(null);
    setWhy(false);
    setNote(null);
    setPraise(null);
    started.current = clock.now();
    setBusy(false);
    // The next trial is held on the run before a stop can take the screen (S80): "Go on" shows this very trial.
    const coming = queue.next();
    run.holdTrial(queue, coming);
    run.restInStep(queue);
    setTrial(coming);
  };

  const override = async (reason: 'my_answer_right' | 'too_easy') => {
    if (!settled) return;
    const id = await settled.id;
    if (!id) return;
    await api.write({ type: 'override', review: id, rating: overrideRating(reason), reason, ...(settled.answer ? { answer: settled.answer } : {}) });
    const correct = settled.correct || reason === 'my_answer_right';
    run.settleTrial(queue, { correct, firstAttempt: correct && settled.attempts === 1 });
    setSettled({ ...settled, correct, typedWrong: false, canEasy: false });
    setNote(t(reason === 'my_answer_right' ? 'exercise.noted_right' : 'exercise.noted_easy'));
  };

  return (
    <div class="trial" ref={box}>
      {task && <TaskLine tone={mode.turn ? 'turn' : task.kind} kind={mode.turn ? t('scene.task.kind.turn') : t(`exercise.task.kind.${task.kind}`)} how={t(`exercise.task.how.${task.how}`)} />}
      <TrialRenderer key={trial.key} api={api} />
      <FeedbackPanel
        view={fb}
        achievement={praise}
        showExplain={why}
        unit={unit}
        name={run.learnerName}
        rate={effRate()}
        rotation={rotation}
        onLookup={api.lookup}
      />
      {settled && (
        <Actions
          busy={busy}
          note={note}
          onNext={() => void next()}
          onWhy={fb?.explain && fb.tone === 'correct' && !why ? () => setWhy(true) : undefined}
          onRight={settled.typedWrong ? () => void override('my_answer_right') : undefined}
          onEasy={settled.canEasy && trial.graded ? () => void override('too_easy') : undefined}
        />
      )}
    </div>
  );
}
