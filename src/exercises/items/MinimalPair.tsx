/**
 * minimal_pair, the arcade (LIS-01, LIS-02, LIS-08, GAM-04): `explain_en` opens the round as the phonetic note;
 * the non-held-out trials run in seeded order (held-out ones only in checks and probes). Each trial plays one token
 * with no text (voices rotated) and the learner taps one of `labels`; right or wrong at once, and after an error the
 * token replays with its word and `gloss_en`. Each trial writes a review with item `<id>#<index>`, no cards. The
 * round ends with a tally against the learner's own best; no timer.
 */
import { useMemo, useState } from 'preact/hooks';
import { CarrierNote } from '../../audio/CarrierNote';
import { PlayButton } from '../../audio/PlayButton';
import { t } from '../../copy';
import { Foot } from '../../ui/Foot';
import type { MinimalPairItem } from '../../content/types';
import type { RendererProps } from '../api';
import { bestRound, pairRound } from '../grading';
import { OptionList } from '../OptionList';
import { EnglishText } from '../../ui/EnglishText';

export function MinimalPair({ api }: RendererProps) {
  const item = api.trial.item as MinimalPairItem;
  const round = useMemo(() => pairRound(item, api.env.seed, api.env.check), [item.id]);
  const best = useMemo(() => bestRound(api.env.events, item.id), [item.id]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const current = round[i];

  if (!current) return null;
  const pick = (label: number) => {
    if (picked !== null) return;
    setPicked(label);
    const ok = label === current.trial.label;
    if (ok) setRight(right + 1);
    api.say({
      type: ok ? 'correct' : 'answer', answer: item.labels[current.trial.label] ?? '',
      spanish: ok ? undefined : current.trial.es, audio: ok ? undefined : current.trial.es, explain: ok ? undefined : current.trial.gloss_en,
    });
    void api.review({
      item: `${item.id}#${current.index}`, cards: [], rating: ok ? 3 : 1, attempts: 1, hinted: false, check: ok ? 'correct' : 'wrong',
      answer: item.labels[label], captions: false, skill: 'listening', format: 'recognition',
    });
  };
  const advance = () => {
    const total = round.length;
    if (i + 1 < total) {
      setI(i + 1);
      setPicked(null);
      api.feedback(null);
      return;
    }
    const tally = t('pairs.tally', { right, total });
    api.feedback({ tone: 'info', message: best === null ? `${tally} ${t('pairs.first')}` : `${tally} ${t('pairs.best', { best, total })}` });
    api.finish({ correct: true });
    setI(total);
  };

  return (
    <div class="item item-pairs">
      {i === 0 && picked === null && <p class="note-block"><EnglishText text={item.explain_en} /></p>}
      {i === 0 && <CarrierNote text={current.trial.es} />}
      <p class="muted">{t('pairs.trial_of', { n: i + 1, total: round.length })}</p>
      <PlayButton key={i} text={current.trial.es} rotation={api.env.rotation + i} rate={api.rate()} autoPlay={1} />
      <OptionList key={`o${i}`} options={item.labels} onPick={pick} picked={picked} answer={current.trial.label} />
      {picked !== null && (
        <Foot>
          <button type="button" class="btn btn-primary" onClick={advance}>
            {t('common.next')}
          </button>
        </Foot>
      )}
    </div>
  );
}
