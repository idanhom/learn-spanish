/**
 * Which of the measures on Me have anything to show (S75): a link to an empty view teaches a new learner that the
 * page is broken. Each measure appears with its first piece of data and never goes away again. Pure.
 */
import type { AppEvent } from '../store/events';

export const MEASURES = ['skills', 'words', 'grammar', 'memory', 'time', 'checks', 'speaking'] as const;
export type Measure = (typeof MEASURES)[number];

export function measuresWithData(events: readonly AppEvent[]): Measure[] {
  const has = new Set<Measure>();
  for (const e of events) {
    if (e.type === 'review') {
      has.add('skills');
      has.add('words');
      if (e.cards.some((c) => c.startsWith('gr.'))) has.add('grammar');
      // The view compares the scheduler's forecast with what happened, so it needs a review that carried one.
      if (e.r !== undefined && e.cards.length) has.add('memory');
    } else if (e.type === 'exposure') has.add('words');
    else if (e.type === 'step' && e.completed) {
      has.add('time');
      if (e.context === 'check' || e.context === 'probe') has.add('checks');
    } else if (e.type === 'production' && e.mode === 'spoken') has.add('speaking');
  }
  return MEASURES.filter((m) => has.has(m));
}
