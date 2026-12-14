/**
 * The order tap options are shown in (principle 1, GAM-21, S35): a seeded shuffle per session and trial, so the
 * place of the right answer in the content file gives nothing away. Content keeps its authored indexes (`answer`,
 * `error_options`); renderers map them through the order. A re-queued trial has its own key, so it gets a new
 * order; a resumed trial keeps its order. Pure.
 */
import { seededRng, shuffle } from '../core/rng';

/** `order[k]` is the authored index of the option shown in place k. */
export function optionOrder(n: number, seed: string): number[] {
  const ids = Array.from({ length: Math.max(0, n) }, (_, i) => i);
  return ids.length < 2 ? ids : shuffle(ids, seededRng(`options:${seed}`));
}

/** The place on screen of the option with authored index `authored`; -1 when it is not in the order. */
export function displayIndex(order: readonly number[], authored: number): number {
  return order.indexOf(authored);
}

/** The seed of a trial's option order: the session's seed and the trial's key. */
export const orderSeed = (sessionSeed: string, trialKey: string): string => `${sessionSeed}:${trialKey}`;
