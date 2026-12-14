/**
 * mystery, ¿Quién lo hizo? (GAM-13, GAM-21, GAM-11): a clue (audio plus text unless the item's skill is
 * listening) and 2 to 4 suspects (cast name; `learner` shows "You", `group` "Everyone"). With 3 or more suspects a
 * wrong first pick replays the clue with a hint naming the cue and allows one more pick (then Hard); with 2, or a
 * second miss, the answer is revealed with the clue and `explain_en` (Again). No exhaustive guessing.
 */
import { useMemo, useState } from 'preact/hooks';
import { course } from '../../content';
import { optionOrder, orderSeed } from '../order';
import { t } from '../../copy';
import type { MysteryItem } from '../../content/types';
import type { RendererProps } from '../api';
import { mysteryPick, mysteryStart } from '../grading';
import { OptionList } from '../OptionList';
import { Stimulus } from '../Stimulus';

const CUE_HINTS = new Set(['person', 'number', 'gender', 'register']);

export function suspectName(id: string): string {
  if (id === 'learner') return t('common.you');
  if (id === 'group') return t('common.everyone');
  return course.cast.find((c) => c.id === id)?.name ?? id;
}

export function Mystery({ api }: RendererProps) {
  const item = api.trial.item as MysteryItem;
  const [state, setState] = useState(mysteryStart);
  const hidden = item.skill === 'listening' || api.env.hideText;
  const names = item.suspects.map(suspectName);
  const order = useMemo(() => optionOrder(item.suspects.length, orderSeed(api.env.seed, api.trial.key)), [api.trial.key]);

  const pick = (i: number) => {
    if (state.done || state.picks.includes(i)) return;
    const s = mysteryPick(item, state, i);
    setState(s);
    if (!s.done) {
      api.feedback({ tone: 'prompt', message: t(`mystery.cue.${CUE_HINTS.has(item.cue) ? item.cue : 'other'}`), audio: item.stimulus_es });
      return;
    }
    api.say({
      type: s.correct ? 'correct' : 'answer', answer: names[item.answer] ?? '', spanish: item.stimulus_es, audio: item.stimulus_es,
      explain: item.explain_en,
    });
    api.settle({
      rating: s.rating ?? 1, attempts: s.picks.length > 1 ? 2 : 1, hinted: s.hint, check: s.correct ? 'correct' : 'wrong',
      answer: item.suspects[i], captions: !hidden,
    });
  };

  const last = state.picks[state.picks.length - 1];
  return (
    <div class="item item-mystery">
      <Stimulus api={api} text={item.stimulus_es} hidden={hidden} answered={state.done} autoPlay />
      <p class="prompt">{item.question_en ?? t('exercise.who_default')}</p>
      <OptionList
        options={names}
        order={order}
        onPick={pick}
        picked={state.done ? (last ?? null) : null}
        answer={item.answer}
        disabled={state.done}
      />
    </div>
  );
}
