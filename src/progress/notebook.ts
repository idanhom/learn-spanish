/**
 * The error notebook (ASM-21, APP-21): every corrected error with its category, the wrong and the corrected form,
 * the source (app, tutor, self) and the date. Each entry has a fix card (`err.<id>:fix`) that the scheduler makes
 * due within 24 hours; "It was a typo" writes `error_delete`, which removes the entry and its card. Entries the
 * learner adds by hand (a tutor's or their own correction) use the same event, so they are scheduled the same way.
 */
import { errorCardId } from '../scheduler/cards';
import { isCorrect } from '../scheduler/grades';
import { sortEvents, type AppEvent, type ErrorEntry, type Rating } from '../store/events';

/** The fixed taxonomy (ASM-21 asks for at least 10); the dialogue engine writes the checker's prompt keys. */
export const ERROR_CATEGORIES = [
  'verb_person', 'verb_tense', 'article', 'gender', 'agreement', 'number', 'register', 'ser_estar', 'preposition',
  'word_order', 'spelling', 'accent', 'vocabulary', 'missing', 'extra', 'english', 'other',
] as const;

export interface NotebookEntry {
  error: ErrorEntry;
  /** Reviews of its fix card */
  reviews: number;
  lastCorrect?: boolean;
  lastDay?: string;
}

export function notebook(events: readonly AppEvent[]): NotebookEntry[] {
  const sorted = sortEvents(events);
  const rating = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'override') rating.set(e.review, e.rating);
  const entries = new Map<string, NotebookEntry>();
  const byCard = new Map<string, string>();
  for (const e of sorted) {
    if (e.type === 'error') {
      entries.set(e.id, { error: e, reviews: 0 });
      byCard.set(errorCardId(e.id), e.id);
    } else if (e.type === 'error_delete') entries.delete(e.error);
    else if (e.type === 'review') {
      for (const c of e.cards) {
        const id = byCard.get(c);
        const entry = id ? entries.get(id) : undefined;
        if (!entry) continue;
        entry.reviews += 1;
        entry.lastCorrect = isCorrect(rating.get(e.id) ?? e.rating);
        entry.lastDay = e.day;
      }
    }
  }
  return [...entries.values()].sort((a, b) => b.error.ts - a.error.ts);
}

/** Entries per category, largest first. */
export function categoryCounts(entries: readonly NotebookEntry[]): [string, number][] {
  const m = new Map<string, number>();
  for (const e of entries) m.set(e.error.category, (m.get(e.error.category) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
