/**
 * choice (mechanics "Item types"): stimulus `audio_es` (listening, text hidden until answered), `prompt_es`
 * (reading; a `___` shows as a gap, audio after answering is the completed sentence) or `prompt_en`; 2 to 4 options,
 * Spanish ones with a play button each except `error_options`. One tap, Good or Again, no retry; feedback shows the
 * right option, the Spanish with audio and `explain_en`. `scored_listening` and checks: no text, natural speed (S13).
 */
import { useMemo, useState } from 'preact/hooks';
import type { ChoiceItem } from '../../content/types';
import type { RendererProps } from '../api';
import { OptionList, UNSURE } from '../OptionList';
import { orderSeed, shownOrder } from '../order';
import { Stimulus } from '../Stimulus';
import { choicePromptAudio, modelAudio, optionAudio, spanishOptions } from '../texts';

export function Choice({ api }: RendererProps) {
  const item = api.trial.item as ChoiceItem;
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const listening = item.audio_es !== undefined;
  // A reading prompt has no audio before the answer, so it always shows: hidden, nothing would be left to answer.
  const hidden = listening || item.scored_listening === true;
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
      {item.audio_es !== undefined && <Stimulus api={api} text={item.audio_es} hidden={hidden} answered={answered} autoPlay />}
      {item.prompt_es !== undefined && (
        <Stimulus api={api} text={item.prompt_es} audio={answered ? choicePromptAudio(item) : null} answered={answered} />
      )}
      {item.prompt_en && <p class="prompt">{item.prompt_en}</p>}
      <OptionList
        options={item.options}
        order={order}
        onPick={pick}
        picked={picked}
        answer={item.answer}
        onUnsure={api.env.single ? () => pick(UNSURE) : undefined}
        spanish={spanish}
        audio={spanish ? (i) => optionAudio(item, i) : undefined}
        errors={item.error_options}
        rate={api.rate()}
      />
    </div>
  );
}
