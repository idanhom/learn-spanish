/**
 * sound_match (SYL-03), the spelling side of the one sound exercise (S58): `written_es` large on screen, and 2 to 4
 * numbered sounds that play one after the other, as a minimal pair plays by itself. Any tap stops them; each has a
 * play button. The learner picks the one that matches the spelling. The right option replays in feedback with
 * `explain_en`. Good or Again; no card. The options' text is the answer, so it shows only after answering.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CarrierNote } from '../../audio/CarrierNote';
import { playText } from '../../audio/player';
import { t } from '../../copy';
import type { SoundMatchItem } from '../../content/types';
import type { RendererProps } from '../api';
import { OptionList, UNSURE } from '../OptionList';
import { displayIndex, optionOrder, orderSeed } from '../order';
import { hasInvented } from '../texts';

/** Silence between two sounds, so they are heard as two */
const SOUND_GAP_MS = 500;

export function SoundMatch({ api }: RendererProps) {
  const item = api.trial.item as SoundMatchItem;
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const order = useMemo(() => optionOrder(item.options_es.length, orderSeed(api.env.seed, api.trial.key)), [api.trial.key]);

  const touched = useRef(false);
  useEffect(() => {
    void (async () => {
      for (const i of order) {
        if (touched.current || (await playText(item.options_es[i] ?? '', { rate: api.rate() })) !== 'played') return;
        await new Promise((r) => setTimeout(r, SOUND_GAP_MS));
      }
    })();
    return () => {
      touched.current = true;
    };
  }, [api.trial.key]);

  const pick = (i: number) => {
    touched.current = true;
    if (answered) return;
    setPicked(i);
    const ok = i === item.answer;
    const right = item.options_es[item.answer] ?? '';
    // "Sound n" names the place on screen, which is what the learner tapped and heard.
    api.say({ type: ok ? 'correct' : 'answer', answer: t('sound.option', { n: displayIndex(order, item.answer) + 1 }), spanish: right, audio: right, explain: item.explain_en });
    api.settle({ rating: ok ? 3 : 1, attempts: 1, hinted: false, check: ok ? 'correct' : i === UNSURE ? 'skip' : 'wrong', answer: item.options_es[i], captions: false });
  };

  return (
    <div class="item item-sound" onClickCapture={() => { touched.current = true; }}>
      <CarrierNote text={item.options_es[0] ?? ''} invented={hasInvented(item)} />
      {item.pseudo && <p class="label-tag">{t('common.invented_word')}</p>}
      <p class="written" lang="es-MX">
        {item.written_es}
      </p>
      <OptionList
        options={item.options_es}
        order={order}
        labels={answered ? undefined : item.options_es.map((_, i) => t('sound.pick', { n: i + 1 }))}
        spanish
        audio={(i) => item.options_es[i]}
        playLabel={(i) => t('sound.option', { n: i + 1 })}
        onPick={pick}
        picked={picked}
        answer={item.answer}
        onUnsure={api.env.single ? () => pick(UNSURE) : undefined}
        rate={api.rate()}
      />
    </div>
  );
}
