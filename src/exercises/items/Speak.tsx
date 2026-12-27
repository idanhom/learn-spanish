/**
 * speak (SPE-15 to SPE-17, SPK-10, SLA-15, MTH-01), v1 with no recognition: the prompt by `prompt_kind` (for
 * `repeat` and `pseudo` the model plays first); with `planning_seconds`, "Take your time to plan" and Ready, no
 * countdown. The learner records (src/recorder fills the hook; without a microphone it falls back) or says it
 * aloud and taps "I said it"; only then the model plays with its text, and "Compare" plays model then learner,
 * loudness matched (SPE-17). With `model_after` they say it once more. Self-check: Said it, Partly, Not yet; "Try
 * again" always offered. A `personal` answer can be typed into the personal script with "Hear it" (SPE-02).
 * Events: one `production` per attempt and one `exposure` (source `speak`).
 */
import { useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { hasSlot, LEARNER_VOICE } from '../../audio/manifest';
import { t } from '../../copy';
import { Foot } from '../../ui/Foot';
import type { SpeakItem } from '../../content/types';
import { SpanishText } from '../../ui/SpanishText';
import type { RendererProps } from '../api';
import { comparer, recorder, type RecordedTake } from '../hooks';
import { PersonalKeep } from '../PersonalKeep';
import { SelfCheck } from '../SelfCheck';
import { Stimulus } from '../Stimulus';

type Phase = 'plan' | 'speak' | 'model' | 'again' | 'check';

export function Speak({ api }: RendererProps) {
  const item = api.trial.item as SpeakItem;
  const round2 = api.env.round === 2;
  const showFirst = item.prompt_kind === 'repeat' || item.pseudo === true;
  const [phase, setPhase] = useState<Phase>(item.planning_seconds && !round2 ? 'plan' : 'speak');
  const [take, setTake] = useState<RecordedTake>({ mic: false });
  const [attempts, setAttempts] = useState(0);
  const Recorder = recorder.value;
  const Comparer = comparer.value;
  const name = api.env.learnerName;
  // A model with the learner's name plays its clip with the default name (open item 18a); other slots have no clip.
  const modelClip = hasSlot(item.model_es) ? null : item.model_es;

  const spoke = (tk: RecordedTake) => {
    setTake(tk);
    setPhase('model');
  };
  const afterModel = () => setPhase(item.model_after ? 'again' : 'check');
  const selfChecked = (self: 'yes' | 'partly' | 'not_yet') => {
    const e = {
      type: 'production' as const, item: item.id, mode: 'spoken' as const, self, rehearsal: item.rehearsal === true, free: item.free === true,
      mic: take.mic, ...(take.recording ? { recording: take.recording } : {}), ...(take.durMs ? { durMs: take.durMs } : {}),
      ...(take.track ? { track: take.track } : {}),
    };
    void api.write(e);
    if (attempts === 0) void api.write({ type: 'exposure', items: [...(item.targets ?? [])], source: 'speak', ref: item.id });
    setAttempts(attempts + 1);
    api.finish({ correct: true });
  };

  return (
    <div class="item item-speak">
      {item.prompt_kind === 'question_es' ? (
        <Stimulus api={api} text={item.prompt} answered={false} autoPlay={!round2} />
      ) : (
        <p class="prompt">{item.prompt}</p>
      )}
      {item.pseudo && <p class="label-tag">{t('common.invented_word')}</p>}
      {item.prompt_kind === 'personal' && <p class="muted">{t('speak.personal')}</p>}
      {showFirst && (
        <div class="model">
          <SpanishText text={item.model_es} glossable={!item.pseudo} unit={api.env.unit} name={name} onLookup={api.lookup} class="model-text" />
          {modelClip && <PlayButton text={modelClip} voice={LEARNER_VOICE} rate={api.rate()} autoPlay={round2 ? 0 : 1} />}
        </div>
      )}
      {phase === 'plan' && (
        <>
          <p>{t('speak.plan')}</p>
          <Foot>
            <button type="button" class="btn btn-primary" onClick={() => setPhase('speak')}>
              {t('speak.ready')}
            </button>
          </Foot>
        </>
      )}
      {phase === 'speak' && (
        <div class="speak-now">
          {Recorder ? <Recorder item={item} model={modelClip} onRecorded={spoke} /> : (
            <Foot>
              <button type="button" class="btn btn-primary" onClick={() => spoke({ mic: false })}>
                {t('speak.said_it')}
              </button>
            </Foot>
          )}
          <div class="btn-row">
            <button type="button" class="btn btn-quiet" onClick={() => spoke({ mic: false })}>
              {t('speak.show_model')}
            </button>
          </div>
        </div>
      )}
      {(phase === 'model' || phase === 'again' || phase === 'check') && (
        <div class="model" role="group" aria-label={t('speak.model')}>
          <p class="muted">{t('speak.model')}</p>
          <SpanishText text={item.model_es} glossable={!item.pseudo} unit={api.env.unit} name={name} onLookup={api.lookup} class="model-text" />
          {modelClip && (
            <PlayButton text={modelClip} voice={LEARNER_VOICE} rate={api.rate()} autoPlay={round2 ? 0 : 1} onEnded={phase === 'model' ? afterModel : undefined} />
          )}
          {Comparer && take.mic && <Comparer take={take} model={modelClip} />}
          {phase === 'model' && (
            <button type="button" class="btn" onClick={afterModel}>
              {t('common.continue')}
            </button>
          )}
        </div>
      )}
      {phase === 'check' && item.prompt_kind === 'personal' && <PersonalKeep api={api} question={item.id} />}
      {phase === 'again' && (
        <>
          <p>{t('speak.once_more')}</p>
          <Foot>
            <button type="button" class="btn btn-primary" onClick={() => setPhase('check')}>
              {t('speak.said_it')}
            </button>
          </Foot>
        </>
      )}
      {phase === 'check' && (
        <>
          <SelfCheck key={attempts} question={t('speak.self_check')} labels={[t('speak.self_yes'), t('speak.self_partly'), t('speak.self_not_yet')]} onPick={selfChecked} />
          {attempts > 0 && (
            <button type="button" class="btn btn-quiet" onClick={() => setPhase('speak')}>
              {t('common.try_again')}
            </button>
          )}
        </>
      )}
    </div>
  );
}
