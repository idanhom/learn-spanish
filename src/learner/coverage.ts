/**
 * The coverage dial (S16): for an episode, the mean current retrievability of the items its tokens resolve to,
 * token by token; names count as known (1), glossed, later and unknown tokens as 0. An item's retrievability is the
 * best of its meaning cards (audio_meaning, text_meaning), 0 before any review. The dial never says "you know".
 */
import type { LexiconIndex } from '../content/lexicon';
import { glossesFor, resolveTokens } from '../content/resolve';
import type { Episode, Unit } from '../content/types';
import { RECOGNITION_DIRECTIONS, cardId } from '../scheduler/cards';
import { retrievability, type Card } from '../scheduler/fsrs';

export interface Coverage {
  /** 0 to 1 */
  value: number;
  tokens: number;
}

export function itemRetrievability(item: string, cards: ReadonlyMap<string, Card>, now: number): number {
  let best = 0;
  for (const d of RECOGNITION_DIRECTIONS) {
    const c = cards.get(cardId(item, d));
    if (c) best = Math.max(best, retrievability(c, now));
  }
  return best;
}

export function textCoverage(
  text: string, index: LexiconIndex, unit: Unit, glosses: Record<string, string>, cards: ReadonlyMap<string, Card>, now: number,
): Coverage {
  const toks = resolveTokens(text, index, unit.id, glosses);
  if (!toks.length) return { value: 0, tokens: 0 };
  const memo = new Map<string, number>();
  let sum = 0;
  for (const t of toks) {
    const res = t.res;
    if (res.kind === 'name') sum += 1;
    else if (res.kind === 'chunk' || res.kind === 'known') {
      let r = memo.get(res.id);
      if (r === undefined) {
        r = itemRetrievability(res.id, cards, now);
        memo.set(res.id, r);
      }
      sum += r;
    }
  }
  return { value: sum / toks.length, tokens: toks.length };
}

/** Every Spanish line an episode plays: scene lines and branch consequences. */
export function episodeText(ep: Episode): string {
  const lines = [...ep.scenes.flatMap((s) => s.lines), ...(ep.branch?.options.flatMap((o) => o.lines) ?? [])];
  return lines.map((l) => l.es).join(' ');
}

export function episodeCoverage(unit: Unit, index: LexiconIndex, cards: ReadonlyMap<string, Card>, now: number): Coverage {
  return textCoverage(episodeText(unit.episode), index, unit, glossesFor(unit, { episode: true }), cards, now);
}
