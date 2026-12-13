/**
 * A fluency step (SLA-03, GAM-07): its items twice, round 1 as written, round 2 in a new order with no planning and
 * the model only on tap. The round time is compared with the learner's own round 1 only, never with a timer.
 */
import { useState } from 'preact/hooks';
import { clock } from '../../app/state';
import type { SessionRun } from '../../app/session';
import { t } from '../../copy';
import { Queue } from '../../planner/queue';
import { itemTrial } from '../../planner/trials';
import type { Item } from '../../content/types';
import { TrialLoop } from '../../exercises/TrialLoop';

export interface FluencyProps {
  rounds: [Item[], Item[]];
  unit: string;
  activity: string;
  run: SessionRun;
  onDone: () => void;
}

export function FluencyRunner({ rounds, unit, activity, run, onDone }: FluencyProps) {
  const [round, setRound] = useState<1 | 2>(1);
  const [times, setTimes] = useState<number[]>([]);
  const [start, setStart] = useState(() => clock.now());
  const [over, setOver] = useState(false);
  const makeQueue = (n: 1 | 2) =>
    new Queue((n === 1 ? rounds[0] : rounds[1]).map((item, i) => itemTrial(item, { unit, cat: run.ctx.cat, unlocks: run.ctx.unlocks, context: 'lesson', key: `r${n}:${item.id}#${i}` })));
  const [q, setQ] = useState(() => makeQueue(1));

  const roundDone = () => {
    setTimes([...times, Math.round((clock.now() - start) / 1000)]);
    if (round === 1) {
      setRound(2);
      setStart(clock.now());
      setQ(makeQueue(2));
      return;
    }
    setOver(true);
  };

  if (over) {
    return (
      <div class="card">
        <p>{t('speak.round_times', { a: times[0] ?? 0, b: times[1] ?? 0 })}</p>
        <button type="button" class="btn btn-primary" onClick={onDone}>
          {t('common.continue')}
        </button>
      </div>
    );
  }
  return (
    <div>
      <p class="label-tag">{t('speak.round', { n: round })}</p>
      <TrialLoop key={round} queue={q} run={run} mode={{ round }} stepRef={activity} onDone={roundDone} />
    </div>
  );
}
