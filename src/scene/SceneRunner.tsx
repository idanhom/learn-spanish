/**
 * Plays one scene as a session step: the picture on top, under it the paper being filled in, and one beat at a time.
 * New words and items use the ordinary trial loop, so they reach the reviews like any lesson's. An answer in the
 * talk is logged with its targets and moves the story; nobody marks it right or wrong, the reply does that.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { SessionRun } from '../app/session';
import { events, lexicon, unitById } from '../app/state';
import { PlayButton } from '../audio/PlayButton';
import { LEARNER_VOICE, voiceOf } from '../audio/manifest';
import { course } from '../content';
import type { Unit } from '../content/types';
import { t } from '../copy';
import { SpanishField } from '../exercises/SpanishField';
import { TrialLoop } from '../exercises/TrialLoop';
import { introTrial } from '../planner/intro';
import { Queue } from '../planner/queue';
import { itemTrial } from '../planner/trials';
import type { SessionStep } from '../planner/types';
import { speakerName } from '../story/Lines';
import { useNumberKeys } from '../ui/numberKeys';
import { SpanishText } from '../ui/SpanishText';
import type { Mood, Person } from './art/People';
import { Stage } from './art/Stage';
import { advance, beatOf, okFlag } from './engine';
import { stateFromLog, turnEvent } from './log';
import type { AskBeat, ItemBeat, LineBeat, Move, NoteBeat, PlayScene, SceneState, WordsBeat } from './types';
import './scene.css';

type SceneStep = Extract<SessionStep, { type: 'scene' }>;
type Lookup = (items: string[], token: string) => void;

/** Who is in the picture, and how they look, after the beats passed so far. */
function cast(scene: PlayScene, s: SceneState): { who: Person; mood: Mood }[] {
  let people: { who: Person; mood: Mood }[] = [];
  for (const id of [...s.path, s.at]) {
    const b = beatOf(scene, id);
    if (b.people) people = b.people.map((p) => ({ who: p.who, mood: p.mood ?? 'calm' }));
    if (b.kind === 'line') people = people.map((p) => (p.who === b.speaker ? { ...p, mood: b.mood ?? 'calm' } : p));
  }
  return people;
}

/** The last thing said, kept in sight while the learner answers. */
function lastLine(scene: PlayScene, s: SceneState): LineBeat | undefined {
  const id = s.path[s.path.length - 1];
  const b = id === undefined ? undefined : beatOf(scene, id);
  return b?.kind === 'line' ? b : undefined;
}

export function SceneRunner({ step, run, onDone }: { step: SceneStep; run: SessionRun; onDone: (completed: boolean) => void }) {
  const { scene } = step;
  const unit = unitById(step.unit);
  const match = { lexicon: lexicon.value ?? undefined };
  const kept = run.keep(step, 'scene', () => ({ state: stateFromLog(scene, events.value, match) }));
  const [state, setState] = useState(kept.state);
  const box = useRef<HTMLDivElement>(null);
  const beat = beatOf(scene, state.at);
  const lookup = run.lookup(scene.id);

  useEffect(() => {
    if (!box.current?.querySelector('input')) box.current?.focus({ preventScroll: true });
  }, [state]);

  const move = (m: Move) => {
    kept.state = advance(scene, state, m, match);
    setState(kept.state);
  };
  const answer = (b: AskBeat | NoteBeat, m: Extract<Move, { text: string }>, picked: boolean) => {
    const next = advance(scene, state, m, match);
    void run.write(turnEvent(scene, b.id, m, picked));
    // Typed from memory: recall evidence for its words. A picked line is only a choice in the story.
    if (!picked) {
      const right = b.kind === 'note' ? next.flags.includes(okFlag(b.field)) : next.at !== b.unclear;
      void run.write({
        type: 'review', item: `${scene.id}#${b.id}`, unit: step.unit, targets: b.targets, cards: [], rating: right ? 3 : 1, ms: 0, format: 'recall',
        skill: b.kind === 'note' ? 'listening' : 'writing', attempts: 1, hinted: false, check: right ? 'correct' : 'wrong', answer: m.text, rate: 1,
        captions: true, context: 'lesson',
      });
    }
    kept.state = next;
    setState(next);
  };

  const people = cast(scene, state);
  const label = t('scene.stage', { people: people.map((p) => t(`scene.moods.${p.mood}`, { name: speakerName(p.who) })).join(' ') });
  const key = `${beat.id}:${state.path.length}`;
  const before = lastLine(scene, state);

  let body;
  switch (beat.kind) {
    case 'line':
      body = <Line key={key} line={beat} scene={scene} unit={unit} onLookup={lookup} onNext={() => move({ type: 'done' })} />;
      break;
    case 'tell':
      body = (
        <>
          <p class="scene-tell">{beat.text_en}</p>
          <Next onNext={() => move({ type: 'done' })} />
        </>
      );
      break;
    case 'words':
    case 'item':
      body = <Trials key={key} beat={beat} unit={unit} run={run} scene={scene} onDone={() => move(beat.kind === 'item' ? { type: 'result', correct: true } : { type: 'done' })} />;
      break;
    case 'ask':
    case 'note':
      body = (
        <>
          {before && <Said line={before} scene={scene} unit={unit} onLookup={lookup} />}
          {beat.kind === 'ask' && beat.options
            ? <Pick key={key} beat={beat} options={beat.options} onAnswer={(text) => answer(beat, { type: 'said', text }, true)} />
            : <Type key={key} beat={beat} onAnswer={(text) => answer(beat, { type: beat.kind === 'note' ? 'wrote' : 'said', text }, false)} />}
        </>
      );
      break;
    case 'end':
      body = <End scene={scene} state={state} onDone={() => onDone(true)} />;
      break;
    default:
      body = null;
  }

  return (
    <div class="scene">
      <Stage people={people} speaker={beat.kind === 'line' ? beat.speaker : undefined} label={label} />
      {scene.form && Object.keys(state.facts).length > 0 && (beat.form_covered ? <p class="scene-form muted">{t('scene.covered')}</p> : <Form scene={scene} state={state} />)}
      <div class="scene-beat" data-beat={beat.id} tabIndex={-1} ref={box}>{body}</div>
    </div>
  );
}

function Next({ onNext }: { onNext: () => void }) {
  return <button type="button" class="btn btn-primary" onClick={onNext}>{t('common.continue')}</button>;
}

function Said({ line, scene, unit, onLookup, now = false }: { line: LineBeat; scene: PlayScene; unit: Unit | undefined; onLookup: Lookup; now?: boolean }) {
  const [en, setEn] = useState(false);
  const [shown, setShown] = useState(!line.by_ear);
  return (
    <div class={`bubble bubble-${line.speaker}`}>
      <p class="line-speaker" lang="es-MX">{speakerName(line.speaker)}</p>
      {shown ? <SpanishText text={line.es} unit={unit} scope={{ dialogue: scene.id }} onLookup={onLookup} class="line-es" /> : <p class="muted">{t('scene.by_ear')}</p>}
      {shown && en && <p class="muted">{line.en}</p>}
      <div class="btn-row">
        <PlayButton text={line.es} voice={voiceOf(course.cast, line.speaker)} autoPlay={now ? 1 : 0} />
        {shown
          ? <button type="button" class="btn btn-small" aria-pressed={en} onClick={() => setEn(!en)}>{t('common.english')}</button>
          : <button type="button" class="btn btn-small" onClick={() => setShown(true)}>{t('common.show_text')}</button>}
      </div>
    </div>
  );
}

function Line(p: { line: LineBeat; scene: PlayScene; unit: Unit | undefined; onLookup: Lookup; onNext: () => void }) {
  return (
    <>
      <Said line={p.line} scene={p.scene} unit={p.unit} onLookup={p.onLookup} now />
      <Next onNext={p.onNext} />
    </>
  );
}

function Trials({ beat, unit, run, scene, onDone }: { beat: WordsBeat | ItemBeat; unit: Unit | undefined; run: SessionRun; scene: PlayScene; onDone: () => void }) {
  const [queue] = useState(() => {
    if (!unit) return null;
    const trials = beat.kind === 'words'
      ? beat.words.flatMap((id) => unit.lexicon.filter((l) => l.id === id)).map((lx) => introTrial(lx, 'present', unit.id))
      : [itemTrial(beat.item, { unit: unit.id, cat: run.ctx.cat, unlocks: run.ctx.unlocks, context: 'lesson' })];
    return new Queue(trials, { once: true });
  });
  return queue ? <TrialLoop queue={queue} run={run} stepRef={scene.id} onDone={onDone} /> : <Next onNext={onDone} />;
}

function Pick({ beat, options, onAnswer }: { beat: AskBeat; options: string[]; onAnswer: (text: string) => void }) {
  useNumberKeys(options.length, (i) => {
    const o = options[i];
    if (o) onAnswer(o);
  }, true);
  return (
    <>
      <p class="prompt">{beat.cue_en}</p>
      <p class="muted">{t('scene.say_pick')}</p>
      <ul class="options">
        {options.map((o, i) => (
          <li key={o} class="option">
            <button type="button" class="option-btn" onClick={() => onAnswer(o)}>
              <span class="option-key" aria-hidden="true">{i + 1}</span>
              <SpanishText text={o} inline />
            </button>
            <PlayButton text={o} voice={LEARNER_VOICE} quiet label={t('dialogue.hear_line')} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Type({ beat, onAnswer }: { beat: AskBeat | NoteBeat; onAnswer: (text: string) => void }) {
  const [text, setText] = useState('');
  const [help, setHelp] = useState(false);
  const note = beat.kind === 'note';
  const send = () => {
    if (text.trim()) onAnswer(text.trim());
  };
  return (
    <>
      <p class="prompt">{note ? beat.label_en : beat.cue_en}</p>
      {!note && <p class="muted">{t('scene.say_type')}</p>}
      <SpanishField value={text} onInput={setText} onSubmit={send} label={t(note ? 'scene.note_label' : 'scene.answer_label')} />
      <div class="btn-row">
        <button type="button" class="btn btn-primary" disabled={!text.trim()} onClick={send}>{t(note ? 'scene.write' : 'dialogue.send')}</button>
        {!note && !help && <button type="button" class="btn" onClick={() => setHelp(true)}>{t('scene.help')}</button>}
      </div>
      {!note && help && (
        <div class="card">
          <SpanishText text={beat.model_es} inline class="model-text" />
          <PlayButton text={beat.model_es} voice={LEARNER_VOICE} autoPlay={1} />
        </div>
      )}
    </>
  );
}

function Form({ scene, state }: { scene: PlayScene; state: SceneState }) {
  return (
    <dl class="scene-form">
      <div class="scene-form-title">{scene.form?.title_en}</div>
      {scene.form?.fields.map((f) => (
        <div key={f.id}>
          <dt>{f.label_en}</dt>
          <dd lang={state.facts[f.id] ? 'es-MX' : undefined}>{state.facts[f.id] ?? t('scene.empty')}</dd>
        </div>
      ))}
    </dl>
  );
}

function End({ scene, state, onDone }: { scene: PlayScene; state: SceneState; onDone: () => void }) {
  const out = (scene.outcomes ?? []).filter((o) => state.flags.includes(o.flag));
  return (
    <>
      <h3>{t('scene.what_followed')}</h3>
      {out.map((o) => <p key={o.flag} class="scene-tell">{o.text_en}</p>)}
      <button type="button" class="btn btn-primary" onClick={onDone}>{t('scene.finish')}</button>
    </>
  );
}
