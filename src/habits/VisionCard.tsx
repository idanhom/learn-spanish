/**
 * A vision scene with its can-do statements and one next concrete action (MOT-24): the scene is never shown alone.
 * Used on the welcome's last screen and on `#/plan`.
 */
import { clock, events, units } from '../app/state';
import { t } from '../copy';
import { schedulingDay } from '../core/day';
import { nextSession, unitProgress } from '../planner/progress';
import type { Step } from '../store/events';
import type { Vision } from './onboarding';

/** The next concrete action: the next unit session by name, or undefined when none is open. */
export function nextStepTitle(): string | undefined {
  const us = units.value ?? [];
  const steps = events.value.filter((e): e is Step => e.type === 'step');
  const ns = nextSession(us, unitProgress(us, steps), schedulingDay(clock.now()));
  return ns ? `${ns.unit.title}: ${ns.title_en}` : undefined;
}

export function candoText(id: string): string {
  for (const u of units.value ?? []) {
    const c = u.cando.find((x) => x.id === id);
    if (c) return c.text_en;
  }
  return id;
}

export function VisionCard({ vision, next }: { vision: Vision; next: string | undefined }) {
  if (!next) return null;
  return (
    <section class="card vision">
      <h2 class="h-small">{t('habits.vision_title')}</h2>
      <p class="vision-scene">{vision.scene}</p>
      <p class="muted">{t('habits.vision_on_way')}</p>
      <ul class="plain-list vision-candos">
        {vision.candos.map((id) => (
          <li key={id}>{candoText(id)}</li>
        ))}
      </ul>
      <p class="vision-next">{t('habits.vision_next', { title: next })}</p>
    </section>
  );
}
