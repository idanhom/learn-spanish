/**
 * The story player (mechanics "Story player", checklist item 9; GAM-10, GAM-11, GAM-12, LIS-23, APP-07, S13). Walks
 * the parts of `storyParts`: the prediction beat (unscored, event `prediction`; a wrong guess schedules the
 * carriers), the scenes, the branch (event `branch`; the latest branch can be chosen again once), the prediction
 * resolved, the questions through the trial loop (context `episode`), the open question as "Next time". It ends with
 * an `exposure` (source `episode`) of the items the played lines resolve to. Outside a session it writes directly.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { SessionRun } from '../app/session';
import { append, events, lexicon } from '../app/state';
import type { Unit } from '../content/types';
import { t } from '../copy';
import { TrialLoop } from '../exercises/TrialLoop';
import { predictionEvent } from '../planner/carriers';
import type { SessionStep } from '../planner/types';
import type { EventInput } from '../store/events';
import { BranchChoice, BranchLines, Prediction, Resolution, SceneView, Transcript } from './Beats';
import { englishOn } from './Lines';
import { latestBranch, playedLines, resolution, resolvedItems, storyParts, type StoryMode } from './plan';

export interface StoryPlayerProps {
  unit: Unit;
  mode: StoryMode;
  scenes?: readonly string[] | undefined;
  /** The running session (questions, carriers); null on the Story tab */
  run?: SessionRun | null | undefined;
  /** The episode step, for its questions queue */
  step?: SessionStep | undefined;
  /** Exposure `ref` of lookups */
  stepRef: string;
  onDone: (completed: boolean) => void;
}

export function StoryPlayer({ unit, mode, scenes, run, step, stepRef, onDone }: StoryPlayerProps) {
  const ep = unit.episode;
  // The English switch holds across this episode's scenes and starts off in each new one.
  useEffect(() => {
    englishOn.value = false;
  }, [ep.id]);
  const [chosen] = useState(() => latestBranch(events.value, ep.id));
  const parts = useMemo(() => storyParts(ep, mode, { scenes, chosen }), [ep, mode]);
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);
  const [guess, setGuess] = useState<number | undefined>(undefined);
  const [option, setOption] = useState<number | undefined>(undefined);
  const [again, setAgain] = useState<'open' | 'choosing' | 'used'>('open');
  const [busy, setBusy] = useState(false);
  const [queue] = useState(() => (run && step && mode === 'episode' ? run.queue(step) : null));
  const head = useRef<HTMLHeadingElement>(null);
  const part = parts[i];

  const write = (e: EventInput) => (run ? run.write(e) : append(e));
  const lookup = (items: string[], token: string) => void write({ type: 'exposure', items, source: 'lookup', ref: stepRef, token });
  // The branch shows the learner's choice, or replays the latest one in a re-encounter or on the Story tab.
  const shown = option ?? (part?.kind === 'branch' && !part.ask ? chosen : undefined);

  const finish = async () => {
    if (busy) return;
    setBusy(true);
    const index = lexicon.value;
    const lines = mode === 'replay' || mode === 'listening' ? parts.flatMap((p) => (p.kind === 'scene' ? p.scene.lines : [])) : playedLines(ep, option ?? chosen);
    const items = index ? resolvedItems(lines, unit, index) : [];
    if (items.length) await write({ type: 'exposure', items, source: 'episode', ref: ep.id });
    onDone(true);
  };

  const next = () => {
    setReady(false);
    if (i + 1 >= parts.length) void finish();
    else setI(i + 1);
  };

  useEffect(() => {
    if (i > 0) head.current?.focus();
    if (part?.kind === 'questions' && !queue) next();
  }, [i]);

  const pick = async (o: number) => {
    const e = predictionEvent(ep, o);
    await write(e);
    if (!e.correct) run?.scheduleCarriers(ep.id, e.carriers);
    setGuess(o);
    next();
  };

  const choose = async (o: number) => {
    const b = ep.branch?.options[o];
    await write({ type: 'branch', episode: ep.id, option: o, ...(b?.register ? { register: b.register } : {}) });
    setReady(false);
    setOption(o);
    if (again === 'choosing') setAgain('used');
  };

  if (!part) return null;

  const sceneCount = parts.filter((p) => p.kind === 'scene').length;
  const sceneN = parts.slice(0, i + 1).filter((p) => p.kind === 'scene').length;
  // A disabled Continue says why: it opens once the part has been heard (or answered).
  const continueBtn = (enabled: boolean, onClick: () => void = next) => (
    <>
      <button type="button" class="btn btn-primary" disabled={!enabled || busy} onClick={onClick}>
        {t('common.continue')}
      </button>
      {!enabled && <p class="muted continue-why">{t('story.continue_why')}</p>}
    </>
  );

  let body;
  switch (part.kind) {
    case 'prediction':
      body = <Prediction episode={ep} onPick={(o) => void pick(o)} />;
      break;
    case 'scene':
      body = (
        <>
          <SceneView key={part.scene.id} scene={part.scene} n={sceneN} total={sceneCount} unit={unit} onLookup={lookup} onFinished={() => setReady(true)} />
          {continueBtn(ready)}
        </>
      );
      break;
    case 'branch':
      body = shown === undefined || again === 'choosing' ? (
        <BranchChoice episode={ep} exclude={again === 'choosing' ? shown : undefined} onChoose={(o) => void choose(o)} />
      ) : (
        <>
          <BranchLines episode={ep} option={shown} unit={unit} onLookup={lookup} onFinished={() => setReady(true)} />
          <div class="btn-row">
            {continueBtn(ready)}
            {part.ask && again === 'open' && ready && (ep.branch?.options.length ?? 0) > 1 && (
              <button type="button" class="btn" onClick={() => setAgain('choosing')}>
                {t('story.choose_again')}
              </button>
            )}
          </div>
        </>
      );
      break;
    case 'resolution': {
      const r = resolution(ep, guess ?? -1);
      body = (
        <>
          {guess !== undefined && <Resolution {...r} />}
          {continueBtn(true)}
        </>
      );
      break;
    }
    case 'questions':
      body = queue && run ? <TrialLoop queue={queue} run={run} stepRef={stepRef} onDone={next} /> : null;
      break;
    case 'open':
      body = (
        <>
          <div class="card">
            <p class="label-tag">{t('story.next_time')}</p>
            <p class="prompt">{ep.open_question_en}</p>
          </div>
          <Transcript episode={ep} unit={unit} option={option} onLookup={lookup} />
          {continueBtn(true, () => void finish())}
        </>
      );
      break;
  }

  return (
    <div class="story">
      {(mode === 'reencounter' || mode === 'replay' || mode === 'listening') && i === 0 && <p class="prompt" lang="es-MX">{ep.title_es}</p>}
      <h3 class="visually-hidden" tabIndex={-1} ref={head}>
        {t(`story.parts.${part.kind}`)}
      </h3>
      {body}
    </div>
  );
}
