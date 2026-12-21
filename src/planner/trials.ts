/**
 * Trials from items and cards (mechanics "Item results to cards", "Cards from the lexicon"). The planner decides
 * which existing cards an answer grades; a locked card is never graded. Due cards are ordered by ascending
 * retrievability (APP-08).
 */
import { isDueToday } from '../core/day';
import type { Item, Unit, UnitId } from '../content/types';
import { cardId, grammarCardId, parseCardId, type CardInfo } from '../scheduler/cards';
import { newCard, retrievability, type Card } from '../scheduler/fsrs';
import type { UnlockState } from '../scheduler/unlocks';
import type { Trial, TrialFormat } from './types';

export type Catalogue = ReadonlyMap<string, CardInfo>;

const RECALL_ITEMS = new Set(['cloze', 'build', 'dictation']);

/** Unscored items never enter FSRS (prequestion, speak, free produce); minimal-pair rounds score per trial inside. */
export function isGradedItem(item: Item): boolean {
  if (item.type === 'prequestion' || item.type === 'speak' || item.type === 'minimal_pair') return false;
  return !(item.type === 'produce' && item.free === true);
}

export function itemFormat(item: Item): TrialFormat {
  if (RECALL_ITEMS.has(item.type) || (item.type === 'produce' && item.free !== true)) return 'recall';
  if (item.type === 'decode' && item.task === 'spot_word') return 'recall';
  return 'recognition';
}

const isRecallItem = (item: Item) => item.type === 'cloze' || item.type === 'build' || (item.type === 'produce' && item.free !== true);

/** The cards an answer to `item` grades, unlocked ones only. */
export function cardsForItem(item: Item, cat: Catalogue, unlocks: UnlockState): string[] {
  const targets = item.targets ?? [];
  const out: string[] = [];
  const add = (id: string) => {
    if (cat.has(id) && unlocks.isUnlocked(id) && !out.includes(id)) out.push(id);
  };
  const lexemes = targets.filter((t) => !t.startsWith('gr.'));
  for (const g of targets.filter((t) => t.startsWith('gr.'))) add(grammarCardId(g));
  if (item.type === 'choice') {
    const spanish = item.prompt_es !== undefined || item.options_lang === 'es';
    for (const l of lexemes) {
      if (item.audio_es !== undefined) add(cardId(l, 'audio_meaning'));
      else if (spanish) add(cardId(l, 'text_meaning'));
    }
  } else if (isRecallItem(item)) {
    const picture = 'prompt_kind' in item && item.prompt_kind === 'picture';
    for (const l of lexemes) {
      const img = cardId(l, 'image_es');
      if (picture && cat.has(img) && unlocks.isUnlocked(img)) add(img);
      else add(cardId(l, 'en_es_typed'));
    }
  }
  return out;
}

export interface ItemTrialOptions {
  unit: UnitId;
  cat: Catalogue;
  unlocks: UnlockState;
  context: NonNullable<Trial['context']>;
  key?: string;
}

export function itemTrial(item: Item, o: ItemTrialOptions): Trial {
  const targets = item.targets ?? [];
  const t: Trial = {
    key: o.key ?? item.id, kind: 'item', family: item.id, format: itemFormat(item), graded: isGradedItem(item),
    // A place-out answer is evidence for the place-out only: a fail must change nothing (S45).
    cards: isGradedItem(item) && o.context !== 'placeout' ? cardsForItem(item, o.cat, o.unlocks) : [], targets, item, unit: o.unit, context: o.context,
  };
  const g = targets.find((x) => x.startsWith('gr.'));
  if (g) t.category = g;
  return t;
}

/** Authored practice items of a unit (activities only, never `check`). */
export function practiceItems(unit: Unit): Item[] {
  return unit.activities.flatMap((a) => a.items ?? []);
}

/**
 * The item a grammar card's review shows: an authored item targeting the point, rotating by earlier reviews,
 * preferring recall items (cloze, produce, build) from the card's second day (mechanics, grammar points).
 */
export function grammarItem(grammar: string, units: readonly Unit[], earlierReviews: number, secondDay: boolean): Item | undefined {
  const all = units.flatMap(practiceItems).filter((i) => isGradedItem(i) && (i.targets ?? []).includes(grammar));
  const recall = all.filter(isRecallItem);
  const pool = secondDay && recall.length ? recall : all;
  return pool.length ? pool[earlierReviews % pool.length] : undefined;
}

export interface DueCard {
  id: string;
  card: Card;
  r: number;
  info?: CardInfo;
}

/**
 * Cards due today, ascending retrievability: scheduler cards due before the next 04:00 that are unlocked, plus
 * unlocked lexeme cards never reviewed (new, due now: form cards after their unlock, MEM-25), plus `extra`
 * (words of skipped units, a few a day, S46). Cards of units no longer in the course are left out.
 */
export function dueCards(
  cards: ReadonlyMap<string, Card>, cat: Catalogue, unlocks: UnlockState, now: number,
  extra: ReadonlyMap<string, Card> = new Map(),
): DueCard[] {
  const out: DueCard[] = [];
  const seen = new Set<string>();
  const push = (id: string, card: Card) => {
    seen.add(id);
    if (!isDueToday(card.due.getTime(), now)) return;
    const info = cat.get(id);
    const d: DueCard = { id, card, r: retrievability(card, now) };
    if (info) d.info = info;
    out.push(d);
  };
  for (const [id, card] of cards) {
    const kind = parseCardId(id).kind;
    if (kind !== 'error' && !cat.has(id)) continue;
    if (!unlocks.isUnlocked(id)) continue;
    push(id, card);
  }
  for (const [id, card] of extra) if (!seen.has(id)) push(id, card);
  for (const [id, info] of cat) {
    if (seen.has(id) || info.kind !== 'lexeme' || !unlocks.isUnlocked(id)) continue;
    push(id, newCard(now));
  }
  return out.sort((a, b) => a.r - b.r || (a.id < b.id ? -1 : 1));
}

export interface CardTrialOptions {
  units: readonly Unit[];
  context: NonNullable<Trial['context']>;
  /** Earlier reviews of the card, to rotate grammar items */
  earlier?: number;
  /** From the item's second scheduling day */
  secondDay?: boolean;
  key?: string;
}

/** A card review as a trial. Lexeme and fix cards are typed (recall, MEM-07); grammar cards show an authored item. */
export function cardTrial(d: DueCard, o: CardTrialOptions): Trial {
  const p = parseCardId(d.id);
  const base = { key: o.key ?? `card:${d.id}`, kind: 'card' as const, graded: true, cards: [d.id], card: d.id, r: d.r, context: o.context };
  if (p.kind === 'error') return { ...base, family: `err.${p.item}`, format: 'recall', targets: [], direction: 'fix' };
  if (p.kind === 'grammar') {
    const item = grammarItem(p.item, o.units, o.earlier ?? 0, o.secondDay ?? false);
    const t: Trial = { ...base, family: p.item, format: item ? itemFormat(item) : 'recall', targets: item?.targets ?? [p.item], direction: 'practice', category: p.item };
    if (item) t.item = item;
    if (d.info?.unit) t.unit = d.info.unit;
    return t;
  }
  const t: Trial = { ...base, family: p.item, format: 'recall', targets: [p.item], direction: p.direction as NonNullable<Trial['direction']> };
  if (d.info?.unit) t.unit = d.info.unit;
  return t;
}
