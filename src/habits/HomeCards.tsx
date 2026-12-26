/**
 * Home-screen cards from habits and backup (app-architecture "Routes and screens", `#/today`): can-dos first
 * (MOT-18) come from TodayCandos; here the fresh-start offer (MOT-09), the iOS Safari tab notice (ARC-09), the
 * weekly ring (MOT-06) and the if-then plan until edited (MOT-10). All are offers on a between-exercise surface,
 * never nags: each closes in one tap, and none blocks a session.
 */
import { useState } from 'preact/hooks';
import { readPrefs, writePrefs } from '../app/prefs';
import { go } from '../app/router';
import { append, clock, events } from '../app/state';
import { IosNotice } from '../backup/IosNotice';
import { t } from '../copy';
import { schedulingDay } from '../core/day';
import { freshStartOffer } from '../planner/welcome';
import { currentPlan } from './plans';
import { PlanLine } from './PlanForm';
import { RingCard } from './RingCard';
import { activeDaysMot07, weekRing } from './ring';

function FreshStart() {
  const evs = events.value;
  const now = clock.now();
  const today = schedulingDay(now);
  const reason = freshStartOffer(evs, now);
  const [closed, setClosed] = useState(readPrefs().freshClosed);
  if (!reason || closed === `${today}:${reason}`) return null;
  if (evs.some((e) => e.type === 'fresh_start' && e.day === today)) return null;
  const take = async () => {
    await append({ type: 'fresh_start', reason });
    go(`#/plan?fresh=${reason}`);
  };
  const close = () => {
    writePrefs({ freshClosed: `${today}:${reason}` });
    setClosed(`${today}:${reason}`);
  };
  return (
    <section class="card fresh">
      <p>{t(`planner.fresh_${reason}`)}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => void take()}>
          {t('habits.fresh_take')}
        </button>
        <button type="button" class="btn btn-quiet" onClick={close}>
          {t('habits.not_now')}
        </button>
      </div>
    </section>
  );
}

export function HomeCards() {
  const evs = events.value;
  const plan = currentPlan(evs);
  const ring = weekRing(evs, clock.now());
  return (
    <>
      <FreshStart />
      <IosNotice />
      {/* Seven empty marks say nothing to a new learner: the ring shows from the first active day. */}
      {ring.active > 0 || activeDaysMot07(evs).length > 0 ? <RingCard ring={ring} /> : null}
      <PlanLine plan={plan} />
    </>
  );
}
