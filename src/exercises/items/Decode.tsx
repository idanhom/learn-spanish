/**
 * decode (LIS-17): audio of `text_es` first, then by `task`: count_words, mark_boundaries, spot_linking (taps, see
 * DecodeTasks), or spot_word (the transcript with the word blanked, typed with the full ladder). Feedback shows
 * the transcript with its audio and `explain_en`. Good or Again, Hard after a retry; no card; skill listening.
 */
import { useState } from 'preact/hooks';
import { t } from '../../copy';
import type { DecodeItem } from '../../content/types';
import { SpanishText } from '../../ui/SpanishText';
import type { RendererProps } from '../api';
import { spotWordText } from '../grading';
import { Stimulus } from '../Stimulus';
import { TypedLadder } from '../TypedLadder';
import { CountWords, MarkBoundaries, SpotLinking } from './DecodeTasks';

function SpotWord({ api, item }: RendererProps & { item: DecodeItem }) {
  const parts = spotWordText(item) ?? { before: item.text_es, after: '' };
  return (
    <>
      <p class="prompt">{t('decode.spot_word')}</p>
      <TypedLadder
        api={api}
        accepted={[String(item.answer)]}
        context="meaning"
        model={item.text_es}
        explain={item.explain_en}
        promptAudio={item.text_es}
        before={<SpanishText text={parts.before} inline />}
        after={<SpanishText text={parts.after} inline />}
      />
    </>
  );
}

export function Decode({ api }: RendererProps) {
  const item = api.trial.item as DecodeItem;
  const [attempt, setAttempt] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);

  const onAnswer = (correct: boolean, answer: string) => {
    if (done) return;
    if (!correct && attempt === 1) {
      api.say({ type: 'prompt', prompt: { key: 'generic', replay: true }, audio: item.text_es });
      setAttempt(2);
      return;
    }
    api.say({ type: correct ? 'correct' : 'model', transcript: true, spanish: item.text_es, audio: item.text_es, explain: item.explain_en });
    api.settle({ rating: correct ? (attempt === 1 ? 3 : 2) : 1, attempts: attempt, hinted: false, check: correct ? 'correct' : 'wrong', answer, captions: false });
    setDone(true);
  };

  const task = { item, attempt, disabled: done, onAnswer };
  return (
    <div class="item item-decode">
      {item.task !== 'spot_word' && <Stimulus api={api} text={item.text_es} hidden answered={done} autoPlay />}
      {item.task === 'spot_word' && <Stimulus api={api} text={item.text_es} noText answered={false} autoPlay />}
      {item.task === 'count_words' && <CountWords {...task} />}
      {item.task === 'mark_boundaries' && <MarkBoundaries {...task} />}
      {item.task === 'spot_linking' && <SpotLinking {...task} />}
      {item.task === 'spot_word' && <SpotWord api={api} item={item} />}
    </div>
  );
}
