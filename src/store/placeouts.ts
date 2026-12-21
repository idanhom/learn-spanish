/**
 * Undoing a skip (S45). The log only grows, so "Take this unit from the start" is a `step` with context `placeout`,
 * not completed, whose activity is `placeout.<unit>`: older versions of the app ignore it. `activePlaceouts` drops
 * the place-out events of a unit written before its latest cancel. Everything that reads place-outs goes through it.
 */
import { compareEvents, type AppEvent, type EventInput } from './events';

export const placeOutStepId = (unit: string): string => `placeout.${unit}`;

export function cancelPlaceOutEvent(unit: string): EventInput {
  return { type: 'step', unit, activity: placeOutStepId(unit), kind: 'placeout', strand: 'language', ms: 0, completed: false, context: 'placeout' };
}

/** The event that undoes a skip. */
export const isCancel = (e: AppEvent): boolean =>
  e.type === 'step' && e.context === 'placeout' && !e.completed && e.unit !== undefined && e.activity === placeOutStepId(e.unit);

/** The events without the cancelled place-outs. Returns the same array when nothing was cancelled. */
export function activePlaceouts<E extends AppEvent>(events: readonly E[]): readonly E[] {
  const cancelled = new Map<string, AppEvent>();
  for (const e of events as readonly AppEvent[]) {
    if (e.type !== 'step' || !e.unit || !isCancel(e)) continue;
    const prev = cancelled.get(e.unit);
    if (!prev || compareEvents(e, prev) > 0) cancelled.set(e.unit, e);
  }
  if (!cancelled.size) return events;
  return events.filter((x) => {
    const e: AppEvent = x;
    const unit = e.type === 'step' && e.context === 'placeout' && e.completed ? e.unit
      : e.type === 'exposure' && e.source === 'placeout' ? e.ref : undefined;
    const c = unit === undefined ? undefined : cancelled.get(unit);
    return !c || compareEvents(e, c) > 0;
  });
}
