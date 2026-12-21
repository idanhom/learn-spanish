/**
 * The skip-ahead test (S45): intro, one question at a time, the result, then the story so far and the first lesson.
 * Which question comes next and what passes is src/planner/skipahead.ts, rebuilt from the log, so a test left or
 * reloaded goes on where it was. One attempt a question; a miss shows the answer (MEM-08). Nothing is skipped until
 * the learner taps a start on the result; the units, with the marker that ends the test, are then written together.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { unlockAudio } from '../../audio/player';
import { go } from '../../app/router';
import { currentRun, startSession, type SessionRun } from '../../app/session';
import { clock, events, units } from '../../app/state';
import type { Unit } from '../../content/types';
import { t } from '../../copy';
import { TrialLoop } from '../../exercises/TrialLoop';
import { Queue } from '../../planner/queue';
import { skipAcceptEvents, skipDeclineEvent, skipOpen, skipStartEvent, skipState, type SkipState } from '../../planner/skipahead';
import { itemTrial } from '../../planner/trials';
import type { SessionStep } from '../../planner/types';

type SkipStep = Extract<SessionStep, { type: 'skip' }>;

interface Kept {
  phase: 'intro' | 'walk' | 'recap';
  /** The state the screen shows: it moves on with Next, not when an answer is written */
  state: SkipState;
  queue: Queue | null;
  /** The furthest unit asked about, so the bar never goes back */
  furthest: number;
  chosen: Unit[];
}

const Title = ({ unit }: { unit: Unit }) => <span lang="es-MX">{unit.title}</span>;

export function SkipRunner({ step, run }: { step: SkipStep; run: SessionRun }) {
  const us = units.value ?? [];
  const ask = (state: SkipState): Queue | null => {
    if (!state.next) return null;
    const { item, unit } = state.next;
    return new Queue([itemTrial(item, { unit: unit.id, cat: run.ctx.cat, unlocks: run.ctx.unlocks, context: 'placeout' })], { once: true });
  };
  const place = (state: SkipState) => (state.next ? us.indexOf(state.next.unit) : 0);
  // On the run, so leaving and coming back shows the same screen (and the same question, answered or not).
  const kept = run.keep<Kept>(step, 'skip', () => {
    const state = skipState(us, events.value);
    return { phase: skipOpen(us, events.value, clock.now()) ? 'walk' : 'intro', state, queue: ask(state), furthest: place(state), chosen: [] };
  });
  const [, setTurn] = useState(0);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const { state } = kept;
  const screen = kept.phase === 'walk' && !state.next ? 'result' : kept.phase;
  useEffect(() => {
    if (screen !== 'walk') heading.current?.focus();
  }, [screen]);

  const fresh = run.ctx.h.playedSteps.length === 0 && state.tested[0] === us[0];
  const advance = () => {
    kept.state = skipState(us, events.value);
    kept.queue = ask(kept.state);
    kept.furthest = Math.max(kept.furthest, place(kept.state));
    setTurn((n) => n + 1);
  };
  const once = async (f: () => Promise<void>) => {
    if (busy) return;
    unlockAudio();
    setBusy(true);
    await f();
    setBusy(false);
  };
  /** The test ends its session itself: the lesson follows at once, with no session close between. */
  const leave = async (lesson: boolean) => {
    run.done = true;
    if (lesson && (await startSession())) return go('#/session');
    if (currentRun.value === run) {
      await run.end(true);
      currentRun.value = null;
    }
    go('#/today');
  };
  const start = () => once(async () => {
    await run.write(skipStartEvent());
    kept.phase = 'walk';
    advance();
  });
  const decline = () => once(async () => {
    await run.write(skipDeclineEvent());
    await leave(fresh);
  });
  const accept = (chosen: Unit[]) => once(async () => {
    await run.writeAll(skipAcceptEvents(chosen));
    kept.chosen = chosen;
    const more = chosen.length < us.length && (state.start !== null || chosen.length < state.passed.length);
    if (more && chosen.some((u) => u.episode.recap_en)) {
      kept.phase = 'recap';
      setTurn((n) => n + 1);
    } else await leave(more && (chosen.length > 0 || fresh));
  });

  if (screen === 'intro') {
    return (
      <>
        <h2 ref={heading} tabIndex={-1}>{t('skip.title')}</h2>
        <p>{t('skip.intro')}</p>
        <p>{t('skip.intro_accents')}</p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" disabled={busy} onClick={() => void start()}>
            {t('skip.start')}
          </button>
          <button type="button" class="btn" disabled={busy} onClick={() => void decline()}>
            {t(fresh ? 'skip.first_lesson' : 'skip.not_now')}
          </button>
        </div>
      </>
    );
  }

  if (screen === 'recap') {
    return (
      <>
        <h2 ref={heading} tabIndex={-1}>{t('skip.recap_title')}</h2>
        <div class="card">
          {kept.chosen.map((u) => u.episode.recap_en && <p key={u.id}>{u.episode.recap_en}</p>)}
        </div>
        <button type="button" class="btn btn-primary" disabled={busy} onClick={() => void once(() => leave(true))}>
          {t('skip.recap_go')}
        </button>
      </>
    );
  }

  if (screen === 'walk' && state.next && kept.queue) {
    const { unit, item, block } = state.next;
    const l0 = state.tested.filter((u) => u.id.startsWith('L0-'));
    const label = block
      ? t('skip.block', { to: l0.length, of: us.length, n: state.answered + 1, total: l0.reduce((n, u) => n + (u.check.skip?.core.length ?? 0), 0) })
      : t('skip.unit_of', { n: us.indexOf(unit) + 1, of: us.length });
    return (
      <>
        <h2 class="visually-hidden">{t('skip.title')}</h2>
        <div class="skip-progress">
          <p class="muted" id="skip-label">{label}</p>
          <progress aria-labelledby="skip-label" value={kept.furthest} max={us.length} />
          {state.passed.length > 0 && state.start && (
            <p class="muted">
              {t('skip.so_far')} <Title unit={state.start} />
            </p>
          )}
        </div>
        <TrialLoop key={item.id} queue={kept.queue} run={run} mode={{ check: true, hideText: true, single: true }} stepRef={unit.id} onDone={advance} />
      </>
    );
  }

  const { passed, start: at, stop } = state;
  const earlier = passed[passed.length - 1];
  return (
    <>
      <h2 ref={heading} tabIndex={-1}>
        {at ? <>{t('skip.result')} <Title unit={at} /></> : t('skip.result_all')}
      </h2>
      {at && <p>{at.situation_en}</p>}
      {stop === 'time' && <p>{t('skip.time_up')}</p>}
      {passed.length > 0 ? <p>{t(passed.length === 1 ? 'skip.sampled_one' : 'skip.sampled', { n: passed.length })}</p> : <p>{t(fresh ? 'skip.none_first' : 'skip.none')}</p>}
      {!at && <p>{t('skip.all_more')}</p>}
      <div class="btn-col">
        <button type="button" class="btn btn-primary btn-wide" disabled={busy} onClick={() => void accept(passed)}>
          {t(at ? 'skip.here' : 'skip.skip_all')}
        </button>
        {earlier && passed.length > 1 && (
          <button type="button" class="btn btn-wide" disabled={busy} onClick={() => void accept(passed.slice(0, -1))}>
            {t(at ? 'skip.earlier' : 'skip.last_unit')} <Title unit={earlier} />
          </button>
        )}
        {passed.length > 0 && (
          <button type="button" class="btn btn-wide" disabled={busy} onClick={() => void accept([])}>
            {t(fresh ? 'skip.first_lesson' : 'skip.stay')}
          </button>
        )}
      </div>
    </>
  );
}
