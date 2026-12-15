/**
 * One scripted dialogue from intro to end (mechanics "Dialogue engine", checklist item 8): the intro with the
 * checklist (SPK-20) and the name question, then the run (partner lines with audio and a register tag, learner turns
 * at the support level with free step-down, repair, recast), then the end screen. "Run it again" starts a new run
 * (context `rerun`) at the chosen level. Writes go through the session when there is one, else straight to the log.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { SessionRun } from '../../app/session';
import { append, events, lexicon } from '../../app/state';
import { course } from '../../content';
import type { AnchorTask, Dialogue, ErrandFamily, Unit } from '../../content/types';
import { cardWords, fillName, learnerName, openLevels, runCaptions, settingFor } from '../../dialogue';
import { LEARNER_NAME_DEFAULT } from '../../config';
import type { DialogueRun, EventInput, Level } from '../../store/events';
import { SaidLine, PartnerNow, Recast } from './Lines';
import { DialogueEnd, DialogueIntro, WordCard } from './Panels';
import { TurnInput } from './TurnInput';
import { useDialogueRun } from './useDialogueRun';

export interface RunnerProps {
  unit: Unit;
  dialogue: Dialogue;
  context: DialogueRun['context'];
  level: Level;
  unseen: boolean;
  /** Captions off and natural speed (a check run, S13) */
  captions?: boolean | undefined;
  /** The conversation of an errand step: its text starts hidden in every run and its card stays in reach (S42, S43) */
  errand?: ErrandFamily | undefined;
  askName: boolean;
  anchor?: { task: AnchorTask; run: 'attempt' | 'repeat' } | undefined;
  run?: SessionRun | null | undefined;
  /** Skip the intro (a rerun from the end screen) */
  skipIntro?: boolean | undefined;
  /** Called after the end screen's Continue; `completed` is whether the last run reached its end */
  onDone: (result: { completed: boolean; success: boolean; context: DialogueRun['context'] }) => void;
}

interface Turned {
  context: DialogueRun['context'];
  level: Level;
  n: number;
}

export function DialogueRunner(p: RunnerProps) {
  const [name, setName] = useState(() => p.run?.learnerName ?? learnerName(events.value) ?? LEARNER_NAME_DEFAULT);
  const [started, setStarted] = useState(p.skipIntro === true);
  const [current, setCurrent] = useState<Turned>({ context: p.context, level: p.level, n: 0 });
  const write = (e: EventInput) => (p.run ? p.run.write(e) : append(e));

  if (!started) {
    return (
      <DialogueIntro dialogue={p.dialogue} anchor={p.anchor} level={p.level} askName={p.askName} errand={p.errand !== undefined} setting={settingFor(p.unit, p.dialogue.id, course.settings)} onStart={(n) => {
        if (n) {
          setName(n);
          if (p.run) p.run.learnerName = n;
          void write({ type: 'settings', learnerName: n });
        }
        setStarted(true);
      }} />
    );
  }
  return (
    <Run key={current.n} {...p} name={name} context={current.context} level={current.level} write={write} rerun={current.n > 0}
      onAgain={(level) => setCurrent({ context: 'rerun', level, n: current.n + 1 })} />
  );
}

function Run(p: RunnerProps & { name: string; write: (e: EventInput) => Promise<unknown>; rerun: boolean; onAgain: (l: Level) => void }) {
  const errand = p.errand !== undefined;
  const captions = runCaptions(p.captions, p.rerun, errand);
  // Natural speed only belongs to a check run (LIS-21, ASM-19): an errand keeps the learner's own speed setting.
  const natural = !runCaptions(p.captions, p.rerun);
  const st = useDialogueRun(p.dialogue, {
    context: p.context, level: p.level, learnerName: p.name, lexicon: lexicon.value ?? undefined, unseen: p.rerun ? false : p.unseen,
    seed: `${p.dialogue.id}:${events.value.length}`, captions,
  }, p.write);
  const end = useRef<HTMLDivElement>(null);
  const lookup = (items: string[], token: string) => void p.write({ type: 'exposure', items, source: 'lookup', ref: p.dialogue.id, token });
  const [partnerKey, setPartnerKey] = useState(0);
  const v = st.view;
  const showCaptions = captions || st.captioned;
  // S43: in an errand the English of a line would hand the fact over as surely as its Spanish text, so it waits
  // for "Show text" as well.
  const english = (en: string | undefined) => (errand && !showCaptions ? undefined : en);

  useEffect(() => {
    if (v.kind === 'end') end.current?.querySelector('h3')?.focus();
  }, [v.kind]);

  const said = (
    <ol class="line-list talk">
      {st.entries.map((e) => <SaidLine key={e.key} entry={{ ...e, en: english(e.en) }} unit={p.unit} dialogue={p.dialogue.id} captions={showCaptions} natural={natural} onLookup={lookup} />)}
    </ol>
  );

  let now;
  if (v.kind === 'partner') {
    now = (
      <PartnerNow key={partnerKey} unit={p.unit} dialogue={p.dialogue.id} captions={showCaptions} natural={natural} onLookup={lookup}
        entry={{ who: 'partner', speaker: v.node.speaker ?? p.dialogue.partner, es: v.es, en: english(v.node.en), register: v.node.register, repair: v.repair }}
        onShowText={captions ? undefined : st.showText}
        onNext={(played) => {
          st.advance(played);
          setPartnerKey(partnerKey + 1);
        }} />
    );
  } else if (v.kind === 'turn') {
    const model = fillName(v.node.model_es ?? '', p.name);
    now = <TurnInput key={`${v.node.id}:${v.level}:${st.entries.length}`} view={v} dialogue={p.dialogue.id} context={p.context} model={model} onSubmit={st.submit} onStepDown={st.stepDown} onSpoken={st.spoken} />;
  } else if (v.kind === 'recast') {
    now = <Recast model={v.model} unit={p.unit} dialogue={p.dialogue.id} onLookup={lookup} onTake={st.acceptRecast} />;
  } else {
    const ctx = st.engine.runContext;
    const check = p.context === 'check' ? (ctx === 'check' ? (v.success ? 'passed' : 'missed') : 'practice') : undefined;
    now = (
      <div ref={end}>
        <DialogueEnd dialogue={p.dialogue} conditions={v.conditions} met={st.engine.met} lowest={st.engine.lowestLevel} spoken={spokenRun(st.engine.events)}
          levels={openLevels(events.value, p.dialogue.id, p.dialogue.success.map((s) => s.id))} check={check}
          onAgain={p.onAgain} onContinue={() => p.onDone({ completed: v.completed, success: v.success, context: ctx })} />
      </div>
    );
  }

  return (
    <div class="talk-run">
      {v.kind !== 'end' && <WordCard words={cardWords(p.dialogue)} />}
      {said}
      {now}
    </div>
  );
}

const spokenRun = (evs: readonly EventInput[]) => evs.some((e) => e.type === 'dialogue' && e.spoken);
