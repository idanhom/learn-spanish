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

/** One number with the same words before and after it in every option: "5 pesos", "aisle 12", "at 7 o'clock". */
const NUMBER_OPTION = /^([^\d]*?)(\d+(?:[.,]\d+)?)([^\d]*)$/u;
const YES = new Set(['yes', 'sí']);

/**
 * The order an option set has of its own, or null: options that differ only in one number ascend ("5 pesos",
 * "15 pesos", "50 pesos"; "aisle 1", "aisle 11", "aisle 12"), and yes comes before no. Such a set reads oddly
 * when shuffled, and its own order says nothing about which option is right. Equal numbers ("4 a.m.", "4 p.m.")
 * and options with different words around the number have no order.
 */
export function naturalOrder(options: readonly string[]): number[] | null {
  if (options.length < 2) return null;
  const plain = options.map((o) => o.normalize('NFC').toLowerCase().replace(/[.!?¡¿\s]/gu, ''));
  if (options.length === 2 && plain.includes('no') && plain.some((p) => YES.has(p))) return plain[0] === 'no' ? [1, 0] : [0, 1];
  const parsed = options.map((o) => NUMBER_OPTION.exec(o.trim()));
  if (parsed.some((m) => m === null)) return null;
  const words = (s: string | undefined) => (s ?? '').toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim();
  const rows = parsed.map((m, i) => ({ i, n: Number((m?.[2] ?? '').replace(',', '.')), unit: `${words(m?.[1])}|${words(m?.[3])}` }));
  if (new Set(rows.map((r) => r.unit)).size !== 1 || new Set(rows.map((r) => r.n)).size !== rows.length) return null;
  return rows.sort((a, b) => a.n - b.n).map((r) => r.i);
}

/** The order a renderer shows `options` in: their own order when they have one, else the seeded shuffle. */
export function shownOrder(options: readonly string[], seed: string): number[] {
  return naturalOrder(options) ?? optionOrder(options.length, seed);
}

/** The place on screen of the option with authored index `authored`; -1 when it is not in the order. */
export function displayIndex(order: readonly number[], authored: number): number {
  return order.indexOf(authored);
}

/** The seed of a trial's option order: the session's seed and the trial's key. */
export const orderSeed = (sessionSeed: string, trialKey: string): string => `${sessionSeed}:${trialKey}`;
