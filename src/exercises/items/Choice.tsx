/**
 * The one Pick screen (S58), for choice and for the ending items (`structured_input`: a sentence that plays, with its
 * text unless it is by ear, and the form named by `cue` as the only route to the answer; SLA-05, GRM-04).
 * choice (mechanics "Item types"): stimulus `audio_es` (listening, text hidden until answered), `prompt_es`
 * (reading; a `___` shows as a gap, audio after answering is the completed sentence) or `prompt_en`; 2 to 4 options,
 * Spanish ones with a play button each except `error_options`. One tap, Good or Again, no retry; feedback shows the
 * right option, the Spanish with audio and `explain_en`. `scored_listening` and checks: no text, natural speed (S13).
 */
import { useMemo, useState } from 'preact/hooks';
import type { ChoiceItem, StructuredInputItem } from '../../content/types';
import type { RendererProps } from '../api';
import { OptionList, UNSURE } from '../OptionList';
import { pickView } from '../kinds';
import { orderSeed, shownOrder } from '../order';
import { Stimulus } from '../Stimulus';
import { choicePromptAudio, modelAudio, optionAudio, spanishOptions } from '../texts';
import { EnglishText } from '../../ui/EnglishText';

export function Choice({ api }: RendererProps) {
  const item = api.trial.item as ChoiceItem | StructuredInputItem;
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const { heard, read, hidden, question } = pickView(item, api.env.hideText);
  const spanish = spanishOptions(item);
  const order = useMemo(() => shownOrder(item.options, orderSeed(api.env.seed, api.trial.key)), [api.trial.key]);

  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    const correct = i === item.answer;
    const right = item.options[item.answer] ?? '';
    const model = modelAudio(item);
    api.say({
      type: correct ? 'correct' : 'answer', answer: right, spanish: model && model !== right ? model : undefined, audio: model, explain: item.explain_en,
    });
    api.settle({ rating: correct ? 3 : 1, attempts: 1, hinted: false, check: correct ? 'correct' : i === UNSURE ? 'skip' : 'wrong', answer: item.options[i], captions: !hidden });
  };

  return (
    <div class="item item-choice">
      {heard !== undefined && <Stimulus api={api} text={heard} hidden={hidden} answered={answered} autoPlay />}
      {read !== undefined && item.type === 'choice' && (
        <Stimulus api={api} text={read} audio={answered ? choicePromptAudio(item) : null} answered={answered} />
      )}
      {question && <p class="prompt"><EnglishText text={question} /></p>}
      <OptionList
        options={item.options}
        order={order}
        onPick={pick}
        picked={picked}
        answer={item.answer}
        onUnsure={api.env.single ? () => pick(UNSURE) : undefined}
        spanish={spanish}
        audio={spanish ? (i) => optionAudio(item, i) : undefined}
        errors={item.type === 'choice' ? item.error_options : undefined}
        rate={api.rate()}
      />
    </div>
  );
}
