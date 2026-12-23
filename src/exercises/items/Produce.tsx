/**
 * produce: the prompt by `prompt_kind` (situation, cue, translate_en as English text; picture as the image plus the
 * English prompt, never the image alone, MTH-08; question_es as Spanish text with audio). The learner types the
 * Spanish, checked against `answers` with the full ladder. With `free: true` (SLA-20) nothing is checked: the model
 * `answers[0]` shows with audio as "one way to say it" and the learner rates it; a `production` event, no FSRS.
 */
import { useState } from 'preact/hooks';
import { t } from '../../copy';
import { Foot } from '../../ui/Foot';
import type { ProduceItem } from '../../content/types';
import type { RendererProps } from '../api';
import { Picture } from '../Picture';
import { SelfCheck } from '../SelfCheck';
import { SpanishField } from '../SpanishField';
import { Stimulus } from '../Stimulus';
import { TypedLadder } from '../TypedLadder';
import { HearIt } from '../../voices/HearIt';

function Prompt({ api, item }: RendererProps & { item: ProduceItem }) {
  if (item.prompt_kind === 'question_es') return <Stimulus api={api} text={item.prompt} answered={false} autoPlay />;
  return (
    <>
      {item.prompt_kind === 'picture' && item.image && <Picture image={item.image} alt={item.prompt} />}
      <p class="prompt">{item.prompt}</p>
    </>
  );
}

function FreeProduce({ api, item }: RendererProps & { item: ProduceItem }) {
  const [value, setValue] = useState('');
  const [sent, setSent] = useState(false);
  const submit = () => {
    if (!value.trim() || sent) return;
    setSent(true);
    api.feedback({ tone: 'info', message: t('feedback.one_way'), spanish: item.answers[0], audio: item.answers[0] });
  };
  return (
    <>
      <SpanishField value={value} onInput={setValue} onSubmit={submit} label={t('exercise.answer_label')} disabled={sent} />
      {!sent && (
        <Foot>
          <button type="button" class="btn btn-primary" disabled={!value.trim()} onClick={submit}>
            {t('exercise.check')}
          </button>
        </Foot>
      )}
      {sent && <HearIt text={value} label={t('voices.hear_yours')} />}
      {sent && (
        <SelfCheck
          question={t('produce.self_check')}
          labels={[t('produce.across'), t('produce.partly'), t('produce.not_yet')]}
          onPick={(self) => {
            void api.write({ type: 'production', item: item.id, mode: 'typed', text: value, self, rehearsal: false, free: true, mic: false });
            api.finish({ correct: true });
          }}
        />
      )}
    </>
  );
}

export function Produce({ api }: RendererProps) {
  const item = api.trial.item as ProduceItem;
  const model = item.answers[0] ?? '';
  return (
    <div class="item item-produce">
      <Prompt api={api} item={item} />
      {item.free ? (
        <FreeProduce api={api} item={item} />
      ) : (
        <TypedLadder
          api={api}
          accepted={item.answers}
          context="form"
          model={model}
          explain={item.explain_en}
          promptAudio={item.prompt_kind === 'question_es' ? item.prompt : undefined}
        />
      )}
    </div>
  );
}
