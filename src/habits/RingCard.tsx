/**
 * The weekly ring (MOT-06, MOT-07): this week's active days against the learner's target, Monday first. No streak,
 * nothing resets; a missed day is simply an empty mark. Hidden when the learner switched the ring off (MOT-26).
 */
import { t } from '../copy';
import { gameLayer } from './game';
import type { WeekRing } from './ring';

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function RingCard({ ring }: { ring: WeekRing }) {
  if (!gameLayer.value.ring) return null;
  return (
    <section class="card ring" aria-label={t('habits.ring_title')}>
      <h2 class="h-small">{t('habits.ring_title')}</h2>
      <ol class="ring-days">
        {ring.marks.map((m, i) => (
          <li key={m.day} class={`ring-day${m.active ? ' is-active' : ''}${m.today ? ' is-today' : ''}`}>
            <span class="ring-dot" aria-hidden="true">
              {m.active ? '●' : '○'}
            </span>
            <span class="ring-label">{t(`habits.days.${DAY_KEYS[i]}`)}</span>
            <span class="visually-hidden">{t(m.active ? 'habits.active' : 'habits.not_active')}</span>
          </li>
        ))}
      </ol>
      <p>{t('habits.ring_line', { n: ring.active, target: ring.target })}</p>
      <p>
        <a class="link-tap" href="#/plan">{t('habits.change_target')}</a>
      </p>
    </section>
  );
}
