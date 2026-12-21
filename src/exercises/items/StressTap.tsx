/**
 * stress_tap (SYL-03): the word as syllable buttons from `syllables` (`pseudo` words labelled "invented word").
 * With `audio_first` the audio plays first and the text stays hidden until answered (LIS-24), so the buttons name
 * syllable positions; otherwise the learner reads, taps, then hears it. Correct when the tapped index is `stressed`.
 * Feedback marks the stressed syllable, plays the word and shows `explain_en`. Good or Again; no card.
 */
import { useState } from 'preact/hooks';
import { CarrierNote } from '../../audio/CarrierNote';
import { PlayButton } from '../../audio/PlayButton';
import { t } from '../../copy';
import type { StressTapItem } from '../../content/types';
import type { RendererProps } from '../api';
import { OptionList, UNSURE } from '../OptionList';

export function StressTap({ api }: RendererProps) {
  const item = api.trial.item as StressTapItem;
  const [picked, setPicked] = useState<number | null>(null);
  const audioFirst = item.audio_first === true;
  const marked = item.syllables.map((s, i) => (i === item.stressed ? s.toUpperCase() : s)).join('-');

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === item.stressed;
    api.say({ type: ok ? 'correct' : 'answer', answer: marked, spanish: item.es, audio: item.es, explain: item.explain_en });
    api.settle({ rating: ok ? 3 : 1, attempts: 1, hinted: false, check: ok ? 'correct' : i === UNSURE ? 'skip' : 'wrong', answer: item.syllables[i], captions: !audioFirst });
  };

  return (
    <div class="item item-stress">
      <p class="prompt">{t('stress.instructions')}</p>
      {item.pseudo && <p class="label-tag">{t('common.invented_word')}</p>}
      {audioFirst && <CarrierNote text={item.es} invented={item.pseudo === true} />}
      {audioFirst && <PlayButton text={item.es} rotation={api.env.rotation} rate={api.rate()} autoPlay={1} />}
      <OptionList
        options={item.syllables}
        labels={audioFirst && picked === null ? item.syllables.map((_, i) => t('stress.syllable', { n: i + 1 })) : undefined}
        spanish
        onPick={pick}
        picked={picked}
        answer={item.stressed}
        onUnsure={api.env.single ? () => pick(UNSURE) : undefined}
      />
    </div>
  );
}
