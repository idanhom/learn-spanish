/**
 * cloze: `text_es` with its `___` as an inline field, `en` beneath as the meaning, "Hint" showing `hint_en`
 * (caps the rating at Hard). Checked against `answers` with the typed-Spanish checker in a form-recall context;
 * the full ladder; the model is the completed sentence with its audio (`text_es` with `answers[0]`).
 */
import type { ClozeItem } from '../../content/types';
import { t } from '../../copy';
import { SpanishText } from '../../ui/SpanishText';
import type { RendererProps } from '../api';
import { modelAudio } from '../texts';
import { TypedLadder } from '../TypedLadder';

export function Cloze({ api }: RendererProps) {
  const item = api.trial.item as ClozeItem;
  const [before = '', after = ''] = item.text_es.split('___');
  const model = modelAudio(item) ?? item.text_es;
  return (
    <div class="item item-cloze">
      <TypedLadder
        api={api}
        accepted={item.answers}
        context="form"
        model={model}
        explain={item.explain_en}
        hint={item.hint_en}
        label={t('exercise.answer_label')}
        before={<SpanishText text={before} inline name={api.env.learnerName} />}
        after={<SpanishText text={after} inline name={api.env.learnerName} />}
      />
      {item.en && <p class="meaning">{item.en}</p>}
    </div>
  );
}
