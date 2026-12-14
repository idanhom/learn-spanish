/**
 * Contrast trial for a pair confused twice (VOC-13): hear one of the two, pick its written form from both, each
 * shown with its gloss. Which side plays is seeded by the trial. Good or Again; logged with item `contrast:<a>|<b>`.
 */
import { useState } from 'preact/hooks';
import { hashString } from '../../core/rng';
import { t } from '../../copy';
import type { RendererProps } from '../api';
import { OptionList } from '../OptionList';
import { Stimulus } from '../Stimulus';
import { lexemeAudio, lexemeText } from '../texts';

export function Contrast({ api }: RendererProps) {
  const pair = api.trial.pair ?? [];
  const lexemes = pair.map((id) => api.env.lexicon?.lexeme(id));
  const [picked, setPicked] = useState<number | null>(null);
  const a = lexemes[0];
  const b = lexemes[1];
  if (!a || !b) return null;
  const answer = hashString(`${api.env.seed}:${api.trial.key}`) % 2;
  const target = answer === 0 ? a : b;
  const texts = [lexemeText(a), lexemeText(b)];
  const labels = [`${texts[0]} (${a.gloss_en})`, `${texts[1]} (${b.gloss_en})`];

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === answer;
    api.say({ type: ok ? 'correct' : 'answer', answer: labels[answer] ?? '', spanish: texts[answer], audio: lexemeAudio(target) });
    api.settle({ rating: ok ? 3 : 1, attempts: 1, hinted: false, check: ok ? 'correct' : 'wrong', answer: texts[i], captions: false, item: api.trial.family });
  };

  return (
    <div class="item item-contrast">
      <p class="prompt">{t('exercise.contrast')}</p>
      <Stimulus api={api} text={lexemeText(target)} audio={lexemeAudio(target)} hidden answered={picked !== null} autoPlay />
      <OptionList options={labels} spanish onPick={pick} picked={picked} answer={answer} />
    </div>
  );
}
