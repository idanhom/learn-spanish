/**
 * Pure grading for the tap-based renderers (mechanics "Item types"): decode
 * tasks (LIS-17), stress tap and the minimal-pair round (LIS-01, LIS-02, GAM-04). Typed answers go through
 * the checker (see ladder.ts); dictation through `alignDictation`.
 */
import { fold } from '../checker/normalize';
import { seededRng, shuffle } from '../core/rng';
import { LETTERS, nfc } from '../content/text';
import type { DecodeItem, MinimalPairItem, MinimalPairTrial } from '../content/types';
import type { AppEvent } from '../store/events';

const WORD_RE = new RegExp(`[${LETTERS}]+`, 'g');

/** Words of a Spanish text in their written case, punctuation dropped. */
export const words = (text: string): string[] => nfc(text).match(WORD_RE) ?? [];

// Decode tasks.
export const countCorrect = (item: DecodeItem, n: number): boolean => n === Number(item.answer);

/** mark_boundaries: the segmented answer as one letter string, and the gap indexes (after letter i) that are word ends. */
export function boundaryTask(item: DecodeItem): { letters: string[]; boundaries: number[] } {
  const ws = words(String(item.answer));
  const letters = ws.flatMap((w) => [...w]);
  const boundaries: number[] = [];
  let n = 0;
  for (const w of ws.slice(0, -1)) {
    n += [...w].length;
    boundaries.push(n - 1);
  }
  return { letters, boundaries };
}

export function boundariesCorrect(item: DecodeItem, picked: Iterable<number>): boolean {
  const want = boundaryTask(item).boundaries;
  const got = [...new Set(picked)].sort((a, b) => a - b);
  return got.length === want.length && got.every((g, i) => g === want[i]);
}

/** spot_linking: the gap index (after word i) between the two linked words of `answer`, or -1. */
export function linkingGap(item: DecodeItem): number {
  const ws = words(item.text_es).map(fold);
  const [a, b] = words(String(item.answer)).map(fold);
  return ws.findIndex((w, i) => w === a && ws[i + 1] === b);
}

/** spot_word: the transcript with the answer word blanked, split around the blank; null when it is absent. */
export function spotWordText(item: DecodeItem): { before: string; after: string } | null {
  const text = nfc(item.text_es);
  const target = fold(String(item.answer));
  for (const m of text.matchAll(WORD_RE)) {
    if (fold(m[0]) === target) return { before: text.slice(0, m.index), after: text.slice(m.index + m[0].length) };
  }
  return null;
}

// Minimal pairs: a round of the non-held-out trials in seeded order; held-out trials only in checks and probes.
export interface RoundTrial {
  trial: MinimalPairTrial;
  /** Index in `item.trials`: the review item is `<id>#<index>` */
  index: number;
}

export function pairRound(item: MinimalPairItem, seed: string, heldOut = false): RoundTrial[] {
  const all = item.trials.map((trial, index) => ({ trial, index })).filter((r) => heldOut || r.trial.held_out !== true);
  return shuffle(all, seededRng(`${item.id}:${seed}`));
}

/** The learner's best earlier round of this item: most correct answers in one session (GAM-04). */
export function bestRound(events: readonly AppEvent[], itemId: string): number | null {
  const bySession = new Map<string, number>();
  for (const e of events) {
    if (e.type !== 'review' || !e.item.startsWith(`${itemId}#`)) continue;
    const k = e.session ?? e.day;
    bySession.set(k, (bySession.get(k) ?? 0) + (e.rating >= 3 ? 1 : 0));
  }
  return bySession.size ? Math.max(...bySession.values()) : null;
}
