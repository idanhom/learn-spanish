/**
 * Session close (mechanics "Activity kinds", MOT-20, MOT-28): the mission on a unit's last session, the summary of
 * what the learner did with any new can-do progress and one next step by name, the plan offer and the backup
 * reminder (src/habits/CloseCards.tsx), then "Done for today" with "More practice" as the secondary button
 * (MEM-27); nothing starts on its own. The "Done for today" tap after the first completed unit session asks for
 * persistent storage (ARC-07, only inside a tap). "Update ready" shows here too (a between-exercise surface,
 * ARC-03); its tap ends the session first.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { preview } from '../../app/preview';
import { go } from '../../app/router';
import { UpdateReady } from '../../app/UpdateReady';
import { currentRun, startSession, type SessionRun } from '../../app/session';
import { clock, events, projection, store, units } from '../../app/state';
import { t } from '../../copy';
import { schedulingDay } from '../../core/day';
import { CloseCards } from '../../habits/CloseCards';
import { plan, planContext } from '../../planner';
import { takenIn } from '../../planner/intro';
import { nextLesson } from '../../planner/progress';
import type { SessionStep } from '../../planner/types';
import { SessionSummaryCard } from '../../progress/SessionSummaryCard';
import { isLessonStep } from '../../store/events';
import { requestPersistence } from '../../store/persist';
import { capital, whenText } from '../../ui/dates';

type Close = Extract<SessionStep, { type: 'close' }>;

/** `rest`: the stop offered part-way through a long lesson (S74), with "Go on" as the other button. */
export function CloseStep({ step, run, rest = false }: { step: Close; run: SessionRun; rest?: boolean }) {
  const [askPersist, setAskPersist] = useState(false);
  useEffect(() => {
    const hasUnitSession = events.value.some(isLessonStep);
    void store.value?.getMeta('persist').then((m) => setAskPersist(hasUnitSession && m === undefined));
  }, []);
  // The stop takes the place of a trial or a step without the step number changing, so nothing else moves the focus
  // or speaks: the heading takes the focus, and a screen reader says it.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (rest) heading.current?.focus();
  }, [rest]);
  const us = units.value ?? [];
  // "More practice" only when an extra session would hold something (nothing reviewed in the last hour, MEM-27).
  const [extra] = useState(() => {
    const state = projection.value?.state;
    const input = { now: clock.now(), events: events.value, units: us, size: 'extra' as const };
    const ctx = planContext(state ? { ...input, state } : input);
    return plan(ctx.input, ctx).steps.some((s) => s.type !== 'close');
  });
  const today = schedulingDay(clock.now());
  const nl = nextLesson(us, events.value, today);
  const next = nl ? { title: nl.title, goal: nl.goal, when: nl.opensOn ? capital(whenText(nl.opensOn, today)) : undefined, rest } : undefined;
  const left = rest ? run.session.steps.slice(run.index.value).reduce((sum, s) => sum + (s.type === 'unit' ? s.activity.minutes : 0), 0) : 0;
  // S80: a stop inside a words step counts words, since the minutes planned for that step say little.
  const at = run.step;
  const words = rest && run.restAt !== null && at?.type === 'unit' && at.run.kind === 'words' ? at.run.lexemes : null;
  const met = words ? takenIn(events.value, at?.type === 'unit' ? at.activity.id : '') : null;
  const done = words && met ? words.filter((l) => met.has(l.id)).length : 0;

  const finish = async (more: boolean) => {
    const s = store.value;
    if (askPersist && s) void requestPersistence(s, clock.now());
    await run.leaveStep();
    await run.end(true);
    currentRun.value = null;
    if (more && (await startSession('extra'))) return;
    go('#/today');
  };

  return (
    <section class="step">
      <h2 tabIndex={-1} ref={heading}>{t(rest ? 'session.rest_title' : 'session.summary')}</h2>
      {rest && (words
        ? <p>{t(words.length - done === 1 ? 'session.rest_words_one' : 'session.rest_words', { done, total: words.length, left: words.length - done })}</p>
        : <p>{t('session.rest_line', { n: left })}</p>)}
      <SessionSummaryCard session={run.id} answered={run.answered} next={next} />
      {step.lastOfUnit && step.mission && (
        <div class="card">
          <p class="muted">{t('session.mission')}</p>
          <p>{step.mission.text_en}</p>
        </div>
      )}
      {/* The offers wait for the real close: a stop part-way is one line and two buttons. */}
      {!preview.value && !rest && <CloseCards />}
      <UpdateReady before={async () => {
        await run.leaveStep();
        await run.end(true);
        currentRun.value = null;
      }} />
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => void finish(false)}>
          {t('common.done_for_today')}
        </button>
        {rest && (
          <button type="button" class="btn" onClick={() => run.goOn()}>
            {t('session.go_on')}
          </button>
        )}
        {!rest && run.session.size !== 'extra' && extra && (
          <button type="button" class="btn" onClick={() => void finish(true)}>
            {t('planner.extra')}
          </button>
        )}
      </div>
    </section>
  );
}
