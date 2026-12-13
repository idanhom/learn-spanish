/**
 * Pure grading for the tap-based renderers (mechanics "Item types"): option items, mystery (GAM-21), build tiles,
 * decode tasks (LIS-17), stress tap and the minimal-pair round (LIS-01, LIS-02, GAM-04). Typed answers go through
 * the checker (see ladder.ts); dictation through `alignDictation`.
 */
import { answerTokens, fold, normalize } from '../checker/normalize';
import { seededRng, shuffle } from '../core/rng';
import { LETTERS, nfc } from '../content/text';
import type { BuildItem, DecodeItem, MinimalPairItem, MinimalPairTrial, MysteryItem } from '../content/types';
import type { AppEvent, Rating } from '../store/events';

const WORD_RE = new RegExp(`[${LETTERS}]+`, 'g');

/** Words of a Spanish text in their written case, punctuation dropped. */
export const words = (text: string): string[] => nfc(text).match(WORD_RE) ?? [];

// Mystery: with 3 or more suspects a wrong first pick gives a hint and one more pick (then Hard); with 2 suspects,
// or a second miss, the answer is revealed (Again). Never more than 3 attempts, no exhaustive guessing.
export interface MysteryState {
  picks: number[];
  done: boolean;
  correct: boolean;
  hint: boolean;
  rating?: Rating;
}

export const mysteryStart = (): MysteryState => ({ picks: [], done: false, correct: false, hint: false });

export function mysteryPick(item: MysteryItem, s: MysteryState, pick: number): MysteryState {
  const picks = [...s.picks, pick];
  if (pick === item.answer) return { picks, done: true, correct: true, hint: s.hint, rating: picks.length === 1 ? 3 : 2 };
  if (item.suspects.length >= 3 && picks.length === 1) return { picks, done: false, correct: false, hint: true };
  return { picks, done: true, correct: false, hint: s.hint, rating: 1 };
}

// Build: tiles are the whitespace tokens of target_es (punctuation stays on its token, ¿ and ¡ on the next one)
// plus the distractors, shuffled with a seed of item id and session.
export interface Tile {
  id: number;
  text: string;
}

export const targetTiles = (item: BuildItem): string[] => nfc(item.target_es).trim().split(/\s+/);

export function buildTiles(item: BuildItem, seed: string): Tile[] {
  const texts = [...targetTiles(item), ...(item.distractors ?? [])];
  const tiles = texts.map((text, id) => ({ id, text }));
  const rng = seededRng(`${item.id}:${seed}`);
  let out = shuffle(tiles, rng);
  for (let i = 0; i < 3 && out.length > 1 && out.every((t, k) => t.id === k); i++) out = shuffle(tiles, rng);
  return out;
}

export interface BuildResult {
  correct: boolean;
  /** Leading placed tiles that match the target ("The first N tiles are right.") */
  firstRight: number;
}

export function checkBuild(item: BuildItem, placed: readonly string[]): BuildResult {
  const target = targetTiles(item).map(normalize);
  const got = placed.map(normalize);
  let firstRight = 0;
  while (firstRight < got.length && got[firstRight] === target[firstRight]) firstRight++;
  const correct = answerTokens(placed.join(' ')).join(' ') === answerTokens(item.target_es).join(' ');
  return { correct, firstRight };
}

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
