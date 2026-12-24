/**
 * prequestion (MEM-15): a card labelled "Guess" with `question_en`, optional `audio_es`, 2 to 4 options. The learner
 * taps one; the answer shows at once, with the right option's audio when a clip happens to exist for that text,
 * and `explain_en`. Never scored, never in FSRS or any progress number: one `exposure` (source `prequestion`).
 */
import { useMemo, useState } from 'preact/hooks';
import { t } from '../../copy';
import type { PrequestionItem } from '../../content/types';
import type { RendererProps } from '../api';
import { OptionList } from '../OptionList';
import { orderSeed, shownOrder } from '../order';
import { Stimulus } from '../Stimulus';
import { EnglishText } from '../../ui/EnglishText';

export function Prequestion({ api }: RendererProps) {
  const item = api.trial.item as PrequestionItem;
  const [picked, setPicked] = useState<number | null>(null);
  const spanish = item.options_lang === 'es';
  const order = useMemo(() => shownOrder(item.options, orderSeed(api.env.seed, api.trial.key)), [api.trial.key]);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const right = item.options[item.answer] ?? '';
    api.feedback({
      tone: 'info', message: t('exercise.answer_is', { answer: right }), audio: spanish ? right : undefined, quiet: true,
      explain: item.explain_en,
    });
    void api.write({ type: 'exposure', items: [...(item.targets ?? [])], source: 'prequestion', ref: item.id });
    api.finish({ correct: true });
  };

  return (
    <div class="item item-prequestion">
      <p class="prompt"><EnglishText text={item.question_en} /></p>
      {item.audio_es && <Stimulus api={api} text={item.audio_es} answered={picked !== null} autoPlay />}
      <OptionList options={item.options} order={order} onPick={pick} picked={picked} answer={item.answer} spanish={spanish} />
    </div>
  );
}
