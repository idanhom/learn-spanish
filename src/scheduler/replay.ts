/**
 * Card states rebuilt from the log (ARC-06). `rebuild(events)` sorts by `(ts, dev, seq)`, collects `override`
 * ratings by review id, applies `settings` retention in order, and folds each review into every card it lists;
 * a card is created with `createEmptyCard(new Date(ts))` at its first review. Error entries create their fix
 * card; `error_delete` removes it. `applyEvent` is the same fold, one event at a time, for the projection
 * cache: the result equals `rebuild` over the same events, which the tests assert.
 * S46: the first review of a word of a skipped unit counts Good as Easy. The learner knew the unit, so a word that
 * is still there on its first return is not new: it skips the same-day steps and waits longer. A miss is a miss.
 */
import { RETENTION_DEFAULT } from '../config';
import { compareEvents, sortEvents, type AppEvent, type Base, type Rating } from '../store/events';
import { isCancel } from '../store/placeouts';
import { errorCardId, parseCardId } from './cards';
import { clampRetention, gradeCard, newCard, type Card } from './fsrs';
import { EASY, GOOD } from './grades';

export interface HistoryEntry {
  review: string;
  ts: number;
  rating: Rating;
  retention: number;
}

export interface SchedulerState {
  retention: number;
  cards: Map<string, Card>;
  /** Reviews folded into each card, for re-folding after an override */
  history: Map<string, HistoryEntry[]>;
  overrides: Map<string, 3 | 4>;
  /** Cards graded by each review id */
  reviewCards: Map<string, string[]>;
  /** Creation time of cards made before their first review (error fix cards) */
  created: Map<string, number>;
  /** Words of skipped units, by unit (S46) */
  placed: Map<string, ReadonlySet<string>>;
  last: Pick<Base, 'ts' | 'dev' | 'seq'> | null;
  count: number;
}

export function emptyState(retention: number = RETENTION_DEFAULT): SchedulerState {
  return {
    retention, cards: new Map(), history: new Map(), overrides: new Map(), reviewCards: new Map(), created: new Map(), placed: new Map(),
    last: null, count: 0,
  };
}

/** S46: Good on the first review of a skipped word is Easy. */
function firstRating(s: SchedulerState, id: string, rating: Rating): Rating {
  if (rating !== GOOD || s.cards.has(id)) return rating;
  const { item, kind } = parseCardId(id);
  return kind === 'lexeme' && [...s.placed.values()].some((x) => x.has(item)) ? EASY : rating;
}

function foldCard(s: SchedulerState, id: string): Card | undefined {
  const created = s.created.get(id);
  let card: Card | undefined = created === undefined ? undefined : newCard(created);
  for (const h of s.history.get(id) ?? []) {
    card = gradeCard(card ?? newCard(h.ts), h.ts, s.overrides.get(h.review) ?? h.rating, h.retention);
  }
  return card;
}

/**
 * Fold one event. Returns 'rebuild' without changing the state when the event sorts before the last folded
 * one (an import or another device): the caller then runs `rebuild` over the whole log.
 */
export function applyEvent(s: SchedulerState, e: AppEvent): 'ok' | 'rebuild' {
  if (s.last && compareEvents(e, s.last as Base) <= 0) return 'rebuild';
  s.last = { ts: e.ts, dev: e.dev, seq: e.seq };
  s.count += 1;
  switch (e.type) {
    case 'settings':
      if (e.retention !== undefined) s.retention = clampRetention(e.retention);
      break;
    case 'review': {
      s.reviewCards.set(e.id, [...e.cards]);
      for (const id of e.cards) {
        const entry: HistoryEntry = { review: e.id, ts: e.ts, rating: firstRating(s, id, e.rating), retention: s.retention };
        const hist = [...(s.history.get(id) ?? []), entry];
        s.history.set(id, hist);
        s.cards.set(id, gradeCard(s.cards.get(id) ?? newCard(e.ts), e.ts, s.overrides.get(e.id) ?? entry.rating, s.retention));
      }
      break;
    }
    case 'override':
      s.overrides.set(e.review, e.rating);
      for (const id of s.reviewCards.get(e.review) ?? []) {
        if (!s.cards.has(id)) continue; // deleted since
        const card = foldCard(s, id);
        if (card) s.cards.set(id, card);
      }
      break;
    case 'error': {
      const id = errorCardId(e.id);
      if (!s.cards.has(id)) {
        s.cards.set(id, newCard(e.ts));
        s.created.set(id, e.ts);
      }
      break;
    }
    case 'error_delete': {
      const id = errorCardId(e.error);
      s.cards.delete(id);
      s.history.delete(id);
      s.created.delete(id);
      break;
    }
    case 'exposure':
      if (e.source === 'placeout') s.placed.set(e.ref, new Set(e.items));
      break;
    case 'step':
      if (isCancel(e)) s.placed.delete(e.unit as string);
      break;
    default:
      break;
  }
  return 'ok';
}

/** Full rebuild from the log, in any input order (merge and import replay the union through here). */
export function rebuild(events: readonly AppEvent[]): SchedulerState {
  const sorted = sortEvents(events);
  const s = emptyState();
  // Overrides are known before the reviews they change, so each card is folded once.
  for (const e of sorted) if (e.type === 'override') s.overrides.set(e.review, e.rating);
  for (const e of sorted) {
    if (e.type === 'override') {
      s.last = { ts: e.ts, dev: e.dev, seq: e.seq };
      s.count += 1;
      continue;
    }
    applyEvent(s, e);
  }
  return s;
}

/** Fold a run of new events into a state; falls back to a full rebuild over `all` when one is out of order. */
export function applyEvents(s: SchedulerState, fresh: readonly AppEvent[], all: () => readonly AppEvent[]): SchedulerState {
  for (const e of sortEvents(fresh)) if (applyEvent(s, e) === 'rebuild') return rebuild(all());
  return s;
}
