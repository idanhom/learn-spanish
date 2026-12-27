/**
 * A learner turn at its support level (SPK-17): scripted lines to say aloud and then tap (with up to 2 distractors
 * from other turns), cued keywords as chips that insert at the caret above a typed field, or a free typed field.
 * "Show hints" and "Show options" step down for this turn only, at no cost. "Answer by speaking" (v1, SPK-23):
 * the learner says it aloud, records it when the recorder chunk and a microphone are there (SPE-15 to SPE-17; the
 * take stays on the device, task type = the dialogue id), then hears the model, can compare, and confirms. Nothing
 * is recognised; without a microphone it is "say it aloud" with no recording.
 */
import { useRef, useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { hasSlot, LEARNER_VOICE } from '../../audio/manifest';
import { t } from '../../copy';
import { stepDownNote, type View } from '../../dialogue';
import type { DialogueRun } from '../../store/events';
import { insertAtCaret } from '../../exercises/AccentKeys';
import { comparer, recorder, type RecordedTake } from '../../exercises/hooks';
import { SpanishField } from '../../exercises/SpanishField';
import type { Level } from '../../store/events';
import { useNumberKeys } from '../../ui/numberKeys';
import { SpanishText } from '../../ui/SpanishText';

type TurnView = Extract<View, { kind: 'turn' }>;

export interface TurnInputProps {
  view: TurnView;
  /** The dialogue id: the recording's task type and item prefix */
  dialogue: string;
  /** The run's context: a check run does not say that hints cost nothing */
  context: DialogueRun['context'];
  model: string;
  onSubmit: (text: string, input: 'choice' | 'typed') => void;
  onStepDown: (level: Level) => void;
  onSpoken: (confirmed: boolean) => void;
}

function Chips({ chips, target }: { chips: string[]; target: { current: HTMLInputElement | null } }) {
  if (!chips.length) return null;
  return (
    <div class="talk-chips" role="group" aria-label={t('dialogue.hints_title')}>
      {chips.map((c) => (
        <button key={c} type="button" class="tile" lang="es-MX" onPointerDown={(e) => {
          e.preventDefault();
          const el = target.current;
          if (el) insertAtCaret(el, `${el.value && !el.value.endsWith(' ') ? ' ' : ''}${c} `);
        }} onClick={(e) => {
          if (e.detail !== 0) return;
          const el = target.current;
          if (el) insertAtCaret(el, `${c} `);
          el?.focus();
        }}>
          {c}
        </button>
      ))}
    </div>
  );
}

export function TurnInput({ view, dialogue, context, model, onSubmit, onStepDown, onSpoken }: TurnInputProps) {
  const [text, setText] = useState('');
  const [speaking, setSpeaking] = useState<'off' | 'saying' | 'model'>('off');
  const [take, setTake] = useState<RecordedTake | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const Recorder = recorder.value;
  const Comparer = comparer.value;
  // A model with the learner's name plays its clip with the default name (open item 18a); other slots have no clip.
  const voiced = view.node.model_es && !hasSlot(view.node.model_es) ? model : null;
  useNumberKeys(view.options.length, (i) => {
    const o = view.options[i];
    if (o) onSubmit(o.text, 'choice');
  }, view.level === 'scripted' && speaking === 'off');
  const send = () => {
    if (text.trim()) onSubmit(text.trim(), 'typed');
    setText('');
  };

  if (speaking !== 'off') {
    return (
      <div class="card turn">
        <p>{t(Recorder ? 'dialogue.speak_record' : 'dialogue.speak_now')}</p>
        {speaking === 'saying' && Recorder && (
          <Recorder item={null} itemId={`${dialogue}#${view.node.id}`} task={dialogue} model={voiced} onRecorded={(r) => {
            setTake(r);
            setSpeaking('model');
          }} />
        )}
        {speaking === 'saying' && !Recorder && (
          <button type="button" class="btn btn-primary" onClick={() => setSpeaking('model')}>
            {t('speak.show_model')}
          </button>
        )}
        {speaking === 'model' && (
          <>
            <SpanishText text={model} inline class="model-text" />
            <PlayButton text={model} voice={LEARNER_VOICE} autoPlay={1} />
            {Comparer && take?.mic && <Comparer take={take} model={voiced} />}
            <div class="btn-row">
              <button type="button" class="btn btn-primary" onClick={() => onSpoken(true)}>
                {t('dialogue.said_that')}
              </button>
              <button type="button" class="btn" onClick={() => {
                onSpoken(false);
                setSpeaking('off');
              }}>
                {t('dialogue.said_else')}
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div class="card turn">
      <p class="label-tag">{t(`dialogue.levels.${view.level}`)}</p>
      {view.level === 'scripted' ? (
        <>
          <p>{t('dialogue.say_then_tap')}</p>
          <ul class="options">
            {view.options.map((o, i) => (
              <li key={o.text} class="option">
                <button type="button" class="option-btn" onClick={() => onSubmit(o.text, 'choice')}>
                  <span class="option-key" aria-hidden="true">{i + 1}</span>
                  <SpanishText text={o.text} inline />
                </button>
                <PlayButton text={o.text} voice={LEARNER_VOICE} quiet label={t('dialogue.hear_line')} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p>{t('dialogue.say_then_type')}</p>
          <Chips chips={view.chips} target={field} />
          <SpanishField value={text} onInput={setText} onSubmit={send} label={t('dialogue.type_label')} inputRef={field} />
          <button type="button" class="btn btn-primary" disabled={!text.trim()} onClick={send}>
            {t('dialogue.send')}
          </button>
        </>
      )}
      <div class="btn-row">
        {view.level === 'free' && (
          <button type="button" class="btn btn-small" onClick={() => onStepDown('cued')}>
            {t('dialogue.show_hints')}
          </button>
        )}
        {view.level !== 'scripted' && (
          <button type="button" class="btn btn-small" onClick={() => onStepDown('scripted')}>
            {t('dialogue.show_options')}
          </button>
        )}
        {view.level !== 'scripted' && (
          <button type="button" class="btn btn-small" onClick={() => setSpeaking('saying')}>
            {t('dialogue.answer_by_speaking')}
          </button>
        )}
      </div>
      {stepDownNote(view.level, context) && <p class="note">{t('dialogue.step_down_free')}</p>}
    </div>
  );
}
