/**
 * structured_input (SLA-05, SLA-06, GRM-04): `stimulus_es` as text and audio (audio only when `audio_only`, text
 * then shown after answering), `question_en` and 2 to 4 meaning options; the form named by `cue` is the only route
 * to the answer. One tap, Good or Again; feedback replays the stimulus with its text and `explain_en`, which names
 * the cue. Updates the grammar practice card.
 */
import { useMemo, useState } from 'preact/hooks';
import type { StructuredInputItem } from '../../content/types';
import type { RendererProps } from '../api';
import { OptionList, UNSURE } from '../OptionList';
import { orderSeed, shownOrder } from '../order';
import { Stimulus } from '../Stimulus';

export function StructuredInput({ api }: RendererProps) {
  const item = api.trial.item as StructuredInputItem;
  const [picked, setPicked] = useState<number | null>(null);
  const hidden = item.audio_only === true || api.env.hideText;
  const order = useMemo(() => shownOrder(item.options, orderSeed(api.env.seed, api.trial.key)), [api.trial.key]);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const correct = i === item.answer;
    api.say({
      type: correct ? 'correct' : 'answer', answer: item.options[item.answer] ?? '', spanish: item.stimulus_es, audio: item.stimulus_es,
      explain: item.explain_en,
    });
    api.settle({ rating: correct ? 3 : 1, attempts: 1, hinted: false, check: correct ? 'correct' : i === UNSURE ? 'skip' : 'wrong', answer: item.options[i], captions: !hidden });
  };

  return (
    <div class="item item-structured">
      <Stimulus api={api} text={item.stimulus_es} hidden={hidden} answered={picked !== null} autoPlay />
      {item.question_en && <p class="prompt">{item.question_en}</p>}
      <OptionList options={item.options} order={order} onPick={pick} picked={picked} answer={item.answer}
        onUnsure={api.env.single ? () => pick(UNSURE) : undefined} />
    </div>
  );
}
