/**
 * Plays one scene as a session step: the picture on top, under it the paper being filled in, and one beat at a time.
 * One line above the beat says what it asks for. New words come on one slip of paper (S56) and items use the ordinary
 * trial loop, so both reach the reviews like any lesson's. An answer in the talk is logged with its targets and moves
 * the story; nobody marks it right or wrong, the reply does that.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { SessionRun } from '../app/session';
import { clock, events, lexicon, unitById, units } from '../app/state';
import { PlayButton } from '../audio/PlayButton';
import { LEARNER_VOICE, voiceOf } from '../audio/manifest';
import { course, patterns } from '../content';
import type { Unit } from '../content/types';
import { t } from '../copy';
import { SpanishField } from '../exercises/SpanishField';
import { TrialLoop } from '../exercises/TrialLoop';
import { Queue } from '../planner/queue';
import { itemTrial } from '../planner/trials';
import type { SessionStep } from '../planner/types';
import { speakerName } from '../story/Lines';
import { useNumberKeys } from '../ui/numberKeys';
import { Foot } from '../ui/Foot';
import { SpanishText } from '../ui/SpanishText';
import { TaskLine } from '../ui/TaskLine';
import { GrammarIntro } from '../screens/session/GrammarIntro';
import type { Mood, Person } from './art/People';
import { ColoniaMap } from './art/ColoniaMap';
import { Stage } from './art/Stage';
import type { MapPlace, Setting } from './art/places';
import { computeUnlocks } from '../scheduler/unlocks';
import { gradedInRun, holdsAnswer, sceneCards, triesAt } from './cards';
import { advance, beatOf, okFlag, targetsOf } from './engine';
import { GrammarRow } from './GrammarRow';
import { firstLetters, gradeTyped, type Help } from './hint';
import { carriedInto, stateFromLog, turnEvent } from './log';
import { MyLine } from './MyLine';
import { NewWords } from './NewWords';
import { opened, patternCard, rowOf, type PatternCard } from './pattern';
import { slipWords, taskOfBeat } from './slip';
import type { AskBeat, ItemBeat, LineBeat, Move, NoteBeat, PlaceBeat, PlayScene, SceneState } from './types';
import { verdict } from './verdict';
import './scene.css';

/** Named in English in the line above a bubble and in the picture: the cat is in no cast list, the man at the window has no name yet, and the walk-on people are "el señor" and "la señora" in the cast. */
const EXTRAS: readonly string[] = ['canela', 'tomas', 'guest_f', 'guest_m'];
const figureName = (who: Person): string => (EXTRAS.includes(who) ? t(`scene.extras.${who}`) : speakerName(who));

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

/** Where it happens now: the last setting given, and the number on the door there. */
function place(scene: PlayScene, s: SceneState): { setting: Setting; door?: string } {
  let out: { setting: Setting; door?: string } = { setting: 'fonda' };
  for (const id of [...s.path, s.at]) {
    const b = beatOf(scene, id);
    if (b.setting) out = { setting: b.setting, ...(b.door ? { door: b.door } : {}) };
  }
  return out;
}

/** The paper is on the table: from its beat on, or once something is written on it. */
const formOut = (scene: PlayScene, s: SceneState): boolean => scene.form !== undefined
  && (scene.form.from ? [...s.path, s.at].includes(scene.form.from) : scene.form.fields.some((f) => s.facts[f.id] !== undefined));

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
  const all = units.value ?? [];
  const earlier = all.slice(0, Math.max(0, all.findIndex((u) => u.id === step.unit)));
  const kept = run.keep(step, 'scene', () => ({ state: stateFromLog(scene, events.value, match, carriedInto(scene, unit?.play?.scenes ?? [], events.value, match, earlier)) }));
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
  const answer = (b: AskBeat | NoteBeat, m: Extract<Move, { text: string }>, picked: boolean, help: Help = 'none', ms = 0) => {
    const next = advance(scene, state, m, match);
    // Read before this answer is written: a second try at the beat stands under the reply to the first (S67).
    const log = events.value;
    const tries = picked ? 0 : triesAt(scene.id, b.id, log);
    void run.write(turnEvent(scene, b.id, m, picked));
    // Typed from memory: recall evidence for its words, and a review of their cards. A picked line is only a choice in the story.
    const targets = targetsOf(b, m.text, match);
    if (!picked && targets.length) {
      const right = b.kind === 'note' ? next.flags.includes(okFlag(b.field)) : next.at !== b.unclear;
      const above = lastLine(scene, state);
      const grade = gradeTyped(right, help, tries > 0 ? { shown: above !== undefined && holdsAnswer(above.es, m.text) } : undefined);
      const cards = sceneCards(targets, {
        cat: run.ctx.cat, unlocks: computeUnlocks(log), graded: gradedInRun(scene.id, log), rating: grade.rating, byEar: b.kind === 'note', retry: tries > 0,
      });
      void run.write({
        type: 'review', item: `${scene.id}#${b.id}`, unit: step.unit, targets, cards, ...grade, ms: Math.round(ms), format: 'recall',
        skill: b.kind === 'note' ? 'listening' : 'writing', answer: m.text, rate: 1,
        captions: true, context: 'lesson',
      });
    }
    kept.state = next;
    setState(next);
  };

  const people = cast(scene, state);
  const where = place(scene, state);
  const go = (b: PlaceBeat, p: MapPlace) => {
    void run.write(turnEvent(scene, b.id, { type: 'went', text: p }, true));
    move({ type: 'went', text: p });
  };
  const label = t('scene.stage', { place: t(`scene.settings.${where.setting}`), people: people.map((p) => t(`scene.moods.${p.mood}`, { name: figureName(p.who) })).join(' ') });
  const key = `${beat.id}:${state.path.length}`;
  const before = lastLine(scene, state);
  const task = taskOfBeat(beat);
  const chip = task && (
    <TaskLine tone={task.kind} kind={t(`scene.task.kind.${task.kind}`)} how={t(`scene.task.how.${task.how}`, { name: beat.kind === 'line' ? figureName(beat.speaker) : '' })} />
  );

  const asked = state.said && beatOf(scene, state.said.beat);
  const mine = state.said && asked?.kind === 'ask' && <MyLine text={state.said.text} verdict={verdict(scene, asked, state.said.text, match)} />;

  let body;
  switch (beat.kind) {
    case 'line': {
      const pattern = rowOf(beat, scene, state, patterns);
      const card = pattern && unit && patternCard(pattern, unit, scene, state, all);
      const onOpen = () => card && void run.write({ type: 'exposure', items: [], source: 'grammar', ref: card.pattern.id, token: `${scene.id}#${beat.id}` });
      body = <Line key={key} line={beat} scene={scene} unit={unit} card={card} onOpen={onOpen} onLookup={lookup} onNext={() => move({ type: 'done' })} />;
      break;
    }
    case 'tell':
      body = (
        <>
          <p class="scene-tell">{beat.text_en}</p>
          <Next onNext={() => move({ type: 'done' })} />
        </>
      );
      break;
    case 'words':
      body = <NewWords key={key} words={unit ? slipWords(unit, beat.words) : []} run={run} scene={scene.id} beat={beat.id} onDone={() => move({ type: 'done' })} />;
      break;
    case 'item':
      body = <Trials key={key} beat={beat} unit={unit} run={run} scene={scene} onDone={() => move({ type: 'result', correct: true })} />;
      break;
    case 'ask':
    case 'note':
      body = (
        <>
          {before && <Said line={before} scene={scene} unit={unit} onLookup={lookup} />}
          {chip}
          {beat.kind === 'ask' && beat.options
            ? <Pick key={key} beat={beat} options={beat.options} onAnswer={(text) => answer(beat, { type: 'said', text }, true)} />
            : <Type key={key} beat={beat} onAnswer={(text, help, ms) => answer(beat, { type: beat.kind === 'note' ? 'wrote' : 'said', text }, false, help, ms)} />}
        </>
      );
      break;
    case 'place':
      body = (
        <>
          {before && <Said line={before} scene={scene} unit={unit} onLookup={lookup} />}
          {chip}
          <Places key={key} beat={beat} onGo={(p) => go(beat, p)} />
        </>
      );
      break;
    case 'grammar': {
      const note = unit?.grammar.find((g) => g.id === beat.grammar);
      body = (
        <>
          {note && <GrammarIntro grammar={note} shown={false} brief hint={!opened(events.value)} unit={unit} onLookup={lookup} />}
          <Next onNext={() => move({ type: 'done' })} />
        </>
      );
      break;
    }
    case 'end':
      body = <End scene={scene} state={state} onDone={() => onDone(true)} />;
      break;
    default:
      body = null;
  }

  return (
    <div class="scene">
      {beat.kind === 'place'
        ? <ColoniaMap offered={beat.expect.map((e) => e.place)} onGo={(p) => go(beat, p)} label={t('scene.map')} />
        : <Stage people={people} speaker={beat.kind === 'line' ? beat.speaker : undefined} label={label} setting={where.setting} door={where.door} />}
      {formOut(scene, state) && (beat.form_covered ? <p class="scene-form muted">{t('scene.covered')}</p> : <Form scene={scene} state={state} />)}
      <div class="scene-beat" data-beat={beat.id} tabIndex={-1} ref={box}>{mine}{beat.kind === 'line' || beat.kind === 'words' ? chip : null}{body}</div>
    </div>
  );
}

function Next({ onNext }: { onNext: () => void }) {
  return (
    <Foot>
      <button type="button" class="btn btn-primary" onClick={onNext}>{t('common.continue')}</button>
    </Foot>
  );
}

interface SaidProps {
  line: LineBeat;
  scene: PlayScene;
  unit: Unit | undefined;
  onLookup: Lookup;
  now?: boolean;
  /** The grammar this line offers (S62): only while it is said, never above a question, where it could hold the answer */
  card?: PatternCard | undefined;
  onOpen?: () => void;
}

function Said({ line, scene, unit, onLookup, now = false, card, onOpen }: SaidProps) {
  const [en, setEn] = useState(false);
  const [gram, setGram] = useState(false);
  const toggle = () => {
    if (!gram) onOpen?.();
    setGram(!gram);
  };
  const [shown, setShown] = useState(!line.by_ear);
  return (
    <div class={`bubble bubble-${line.speaker}`}>
      <p class="line-speaker" lang="es-MX">{speakerName(line.speaker)}</p>
      {shown ? <SpanishText text={line.es} unit={unit} scope={{ dialogue: scene.id }} highlight={gram ? line.pattern?.mark : undefined} onLookup={onLookup} class="line-es" /> : null}
      {shown && en && <p class="muted">{line.en}</p>}
      <div class="btn-row">
        <PlayButton text={line.es} voice={voiceOf(course.cast, line.speaker)} autoPlay={now ? 1 : 0} />
        {shown
          ? <button type="button" class="btn btn-small" aria-pressed={en} onClick={() => setEn(!en)}>{t('common.english')}</button>
          : <button type="button" class="btn btn-small" onClick={() => setShown(true)}>{t('common.show_text')}</button>}
      </div>
      {card && <GrammarRow card={card} here={line.pattern?.here_en} open={gram} onToggle={toggle} unit={unit} onLookup={onLookup} />}
    </div>
  );
}

function Line(p: SaidProps & { onNext: () => void }) {
  return (
    <>
      <Said {...p} now />
      <Next onNext={p.onNext} />
    </>
  );
}

function Trials({ beat, unit, run, scene, onDone }: { beat: ItemBeat; unit: Unit | undefined; run: SessionRun; scene: PlayScene; onDone: () => void }) {
  const [queue] = useState(() => {
    if (!unit) return null;
    return new Queue([itemTrial(beat.item, { unit: unit.id, cat: run.ctx.cat, unlocks: run.ctx.unlocks, context: 'lesson' })], { once: true });
  });
  return queue ? <TrialLoop queue={queue} run={run} stepRef={scene.id} onDone={onDone} /> : <Next onNext={onDone} />;
}

function Places({ beat, onGo }: { beat: PlaceBeat; onGo: (p: MapPlace) => void }) {
  useNumberKeys(beat.expect.length, (i) => {
    const e = beat.expect[i];
    if (e) onGo(e.place);
  }, true);
  return (
    <>
      <p class="prompt">{beat.cue_en}</p>
      <ul class="options">
        {beat.expect.map((e, i) => (
          <li key={e.place} class="option">
            <button type="button" class="option-btn" onClick={() => onGo(e.place)}>
              <span class="option-key" aria-hidden="true">{i + 1}</span>
              <span>{t(`scene.places.${e.place}`)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Pick({ beat, options, onAnswer }: { beat: AskBeat; options: string[]; onAnswer: (text: string) => void }) {
  useNumberKeys(options.length, (i) => {
    const o = options[i];
    if (o) onAnswer(o);
  }, true);
  return (
    <>
      <p class="prompt">{beat.cue_en}</p>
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

function Type({ beat, onAnswer }: { beat: AskBeat | NoteBeat; onAnswer: (text: string, help: Help, ms: number) => void }) {
  const [text, setText] = useState('');
  const [help, setHelp] = useState<Help>('none');
  const field = useRef<HTMLInputElement>(null);
  const shownAt = useRef(clock.now());
  const note = beat.kind === 'note';
  const send = () => {
    if (text.trim()) onAnswer(text.trim(), help, clock.now() - shownAt.current);
  };
  const ask = (h: Help) => {
    setHelp(h);
    field.current?.focus();
  };
  return (
    <>
      <p class="prompt">{note ? beat.label_en : beat.cue_en}</p>
      {help !== 'none' && <p class="hint">{t('scene.first_letters')} <span class="first-letters" lang="es-MX">{firstLetters(beat)}</span></p>}
      <SpanishField inputRef={field} value={text} onInput={setText} onSubmit={send} label={note ? beat.label_en : t('scene.answer_label')} />
      <Foot>
        <button type="button" class="btn btn-primary" disabled={!text.trim()} onClick={send}>{t(note ? 'scene.write' : 'dialogue.send')}</button>
      </Foot>
      {help === 'none' && <button type="button" class="btn btn-quiet" onClick={() => ask('letters')}>{t('common.hint')}</button>}
      {!note && help === 'letters' && <button type="button" class="btn btn-quiet" onClick={() => ask('answer')}>{t('scene.help')}</button>}
      {!note && help === 'answer' && (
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
      {out.length > 0 && <h3>{t('scene.what_followed')}</h3>}
      {out.map((o) => <p key={o.flag} class="scene-tell">{o.text_en}</p>)}
      <Foot>
        <button type="button" class="btn btn-primary" onClick={onDone}>{t('scene.finish')}</button>
      </Foot>
    </>
  );
}
