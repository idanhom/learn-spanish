/**
 * Prediction carriers (GAM-11; mechanics "Story player" step 5). A wrong guess at the prediction beat schedules the
 * prediction's `carriers`:
 * - their recognition cards join the end of the session as retrieval trials (`carrierTrials`, run by the shell as a
 *   `carriers` step before the close);
 * - the echo of any session started within 24 hours of the guess holds them too (`recentCarriers` in `plan`);
 * - a carrier not yet introduced gets one extra retrieval right after its introduction (`wordsQueue` option).
 * One recognition card per carrier (the one with the lowest retrievability), so two siblings never crowd one queue.
 */
import { CARRIER_ECHO_HOURS } from '../config';
import { RECOGNITION_DIRECTIONS, cardId } from '../scheduler/cards';
import type { UnlockState } from '../scheduler/unlocks';
import type { AppEvent } from '../store/events';
import { cardTrials, type PlanContext } from './context';
import type { DueCard } from './trials';
import type { SessionStep, Trial } from './types';

/** Carriers of wrong predictions made in the 24 hours before `now`, in log order, each once. */
export function recentCarriers(events: readonly AppEvent[], now: number, hours = CARRIER_ECHO_HOURS): string[] {
  const from = now - hours * 3_600_000;
  const out: string[] = [];
  for (const e of events) {
    if (e.type !== 'prediction' || e.correct || e.ts > now || e.ts < from) continue;
    for (const c of e.carriers) if (!out.includes(c)) out.push(c);
  }
  return out;
}

/** The prediction event a guess writes: unscored, with `correct` and the carriers (GAM-10). */
export function predictionEvent(episode: { id: string; prediction: { answer: number; carriers: string[] } }, option: number) {
  return {
    type: 'prediction' as const, episode: episode.id, option, correct: option === episode.prediction.answer, carriers: [...episode.prediction.carriers],
  };
}

/** Carriers with no introduction yet: the words step gives each one extra retrieval after it (GAM-11). */
export function unintroduced(carriers: readonly string[], unlocks: UnlockState): string[] {
  return carriers.filter((c) => unlocks.items.get(c)?.introDay === undefined);
}

/** One existing, unlocked recognition card per carrier, lowest retrievability first. */
export function carrierCards(carriers: readonly string[], ctx: Pick<PlanContext, 'cards' | 'unlocks'>): DueCard[] {
  const out: DueCard[] = [];
  for (const c of carriers) {
    const own = RECOGNITION_DIRECTIONS.map((d) => ctx.cards.get(cardId(c, d)))
      .filter((d): d is DueCard => d !== undefined && ctx.unlocks.isUnlocked(d.id))
      .sort((a, b) => a.r - b.r);
    if (own[0]) out.push(own[0]);
  }
  return out.sort((a, b) => a.r - b.r);
}

/** Put a `carriers` step before the session's close (once per episode); false when there is nothing to add. */
export function addCarriersStep(steps: SessionStep[], episode: string, carriers: readonly string[]): boolean {
  if (!carriers.length || steps.some((s) => s.type === 'carriers' && s.episode === episode)) return false;
  const step: SessionStep = { type: 'carriers', episode, carriers: [...carriers] };
  const close = steps.findIndex((s) => s.type === 'close');
  if (close < 0) steps.push(step);
  else steps.splice(close, 0, step);
  return true;
}

/** Retrieval trials for the carriers' recognition cards (recall format, graded into FSRS). */
export function carrierTrials(carriers: readonly string[], ctx: PlanContext, context: NonNullable<Trial['context']>): Trial[] {
  return cardTrials(carrierCards(carriers, ctx), ctx, context).map((t) => ({ ...t, key: `carrier:${t.key}` }));
}
