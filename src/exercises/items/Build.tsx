/**
 * build: tiles from `target_es` tokens plus `distractors`, shuffled with a seed of item id and session; prompt from
 * `en` or `situation_en`. Tap a tile to place it, tap a placed tile to send it back; no drag (ARC-28). Correct when
 * the placed sequence normalises to `target_es`. First miss: "The first N tiles are right." and a retry; second
 * miss: the model with audio (Again). Recall format; grades as cloze.
 */
import { useMemo, useState } from 'preact/hooks';
import { LEARNER_VOICE } from '../../audio/manifest';
import { t } from '../../copy';
import type { BuildItem } from '../../content/types';
import { Foot } from '../../ui/Foot';
import type { RendererProps } from '../api';
import { buildTiles, checkBuild, type Tile } from '../grading';

function firstRightText(n: number): string {
  if (n === 0) return t('build.first_right_none');
  return n === 1 ? t('build.first_right_one') : t('build.first_right', { n });
}

export function Build({ api }: RendererProps) {
  const item = api.trial.item as BuildItem;
  const tiles = useMemo(() => buildTiles(item, api.env.seed), [item.id]);
  const [placed, setPlaced] = useState<Tile[]>([]);
  const [attempt, setAttempt] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);
  const free = tiles.filter((x) => !placed.includes(x));

  const finish = (rating: 1 | 2 | 3, check: string, attempts: 1 | 2, answer?: string) => {
    const correct = rating > 1;
    api.say({ type: correct ? 'correct' : 'model', spanish: item.target_es, audio: item.target_es, voice: LEARNER_VOICE, explain: item.explain_en });
    api.settle({ rating, attempts, hinted: api.trial.hinted === true, check, answer, captions: true });
    setDone(true);
  };

  const check = () => {
    const answer = placed.map((x) => x.text).join(' ');
    const r = checkBuild(item, placed.map((x) => x.text));
    if (r.correct) return finish(attempt === 1 && !api.trial.hinted ? 3 : 2, 'exact', attempt, answer);
    if (attempt === 1) {
      api.feedback({ tone: 'prompt', message: firstRightText(r.firstRight) });
      setAttempt(2);
      return;
    }
    finish(1, 'wrong', 2, answer);
  };

  return (
    <div class="item item-build">
      <p class="prompt">{item.situation_en ?? item.en}</p>
      {item.situation_en && <p class="meaning">{item.en}</p>}
      <div class="tiles tiles-placed" role="group" aria-label={t('build.placed')} lang="es-MX">
        {placed.map((x) => (
          <button key={x.id} type="button" class="tile" disabled={done} onClick={() => setPlaced(placed.filter((p) => p !== x))}>
            {x.text}
          </button>
        ))}
      </div>
      <div class="tiles" role="group" aria-label={t('build.tiles')} lang="es-MX">
        {free.map((x) => (
          <button key={x.id} type="button" class="tile" disabled={done} onClick={() => setPlaced([...placed, x])}>
            {x.text}
          </button>
        ))}
      </div>
      {!done && (
        <div class="btn-row">
          <button type="button" class="btn" disabled={!placed.length} onClick={() => setPlaced([])}>
            {t('build.clear')}
          </button>
          <button type="button" class="btn btn-quiet" onClick={() => finish(1, 'skip', attempt)}>
            {t('common.show_me')}
          </button>
        </div>
      )}
      {!done && (
        <Foot>
          <button type="button" class="btn btn-primary" disabled={!placed.length} onClick={check}>
            {t('exercise.check')}
          </button>
        </Foot>
      )}
    </div>
  );
}
