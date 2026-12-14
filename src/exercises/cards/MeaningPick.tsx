/**
 * Meaning recognition: hear the clip and pick the meaning from 4 (introduction step 2), also used for meaning cards
 * the low accuracy band turns into recognition trials (MEM-23). `text_meaning` shows the Spanish text; audio
 * cards play the clip only. Good or Again; feedback shows the Spanish with its audio and the gloss.
 */
import { useMemo, useState } from 'preact/hooks';
import { t } from '../../copy';
import type { RendererProps } from '../api';
import { OptionList } from '../OptionList';
import { Stimulus } from '../Stimulus';
import { lexemeAudio, lexemeText } from '../texts';
import { meaningOptions, trialLexeme } from './lexeme';

export function MeaningPick({ api }: RendererProps) {
  const lx = trialLexeme(api);
  const opts = useMemo(() => (lx ? meaningOptions(api, lx) : null), [api.trial.key]);
  const [picked, setPicked] = useState<number | null>(null);
  if (!lx || !opts) return null;
  const textCard = api.trial.direction === 'text_meaning';
  // S34: a word heard inside its phrase is also shown, so the card asks about one word, not the phrase.
  const text = lexemeText(lx);
  const audio = lexemeAudio(lx);
  const hidden = !textCard && !lx.audio_es;

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === opts.answer;
    api.say({ type: ok ? 'correct' : 'meaning', answer: lx.gloss_en, spanish: text, audio: textCard ? audio : undefined });
    api.settle({ rating: ok ? 3 : 1, attempts: 1, hinted: false, check: ok ? 'correct' : 'wrong', answer: opts.options[i], captions: !hidden, format: 'recognition' });
  };

  return (
    <div class="item item-meaning">
      <p class="prompt">{t(textCard ? 'exercise.pick_meaning_text' : 'exercise.pick_meaning')}</p>
      <Stimulus api={api} text={text} audio={textCard ? null : audio} hidden={hidden} answered={picked !== null} autoPlay={!textCard} />
      <OptionList options={opts.options} onPick={pick} picked={picked} answer={opts.answer} />
    </div>
  );
}
