/**
 * How a grammar note shows (teacher-voice "Density", S26). A note is shown in full until its point passes the
 * MEM-20 threshold: 90% first-attempt accuracy over its last 10 trials. From then on it shows collapsed to the
 * title and `essence_en`, with the full note one tap away (DEN-19). Nothing collapses before the note was shown
 * once (MTH-19). Pure.
 */
import { GRAMMAR_PASS_ACCURACY, GRAMMAR_PASS_TRIALS } from '../config';
import { grammarCardId } from '../scheduler/cards';
import { isCorrect } from '../scheduler/grades';
import type { AppEvent, Rating } from '../store/events';

/** First-attempt correctness of the trials on one grammar point, oldest first; overrides count as their rating. */
export function grammarTrials(events: readonly AppEvent[], grammar: string): boolean[] {
  const over = new Map<string, Rating>();
  for (const e of events) if (e.type === 'override') over.set(e.review, e.rating);
  const card = grammarCardId(grammar);
  const out: boolean[] = [];
  for (const e of events) {
    if (e.type !== 'review' || !(e.targets.includes(grammar) || e.cards.includes(card))) continue;
    out.push(e.attempts === 1 && isCorrect(over.get(e.id) ?? e.rating));
  }
  return out;
}

/** The point passed MEM-20: at least 10 trials, and 90% or more of the last 10 right on the first attempt. */
export function grammarPassed(events: readonly AppEvent[], grammar: string): boolean {
  const last = grammarTrials(events, grammar).slice(-GRAMMAR_PASS_TRIALS);
  if (last.length < GRAMMAR_PASS_TRIALS) return false;
  return last.filter(Boolean).length / last.length >= GRAMMAR_PASS_ACCURACY;
}

export type NoteMode = 'full' | 'collapsed';

/**
 * The note's first view and whether it can be folded. `shown`: the note was shown in a completed step before.
 * `reencounter`: a MEM-12 re-encounter, which shows the note collapsed (mechanics "Activity kinds as session steps").
 */
export function noteView(o: { shown: boolean; passed: boolean; reencounter?: boolean | undefined }): { mode: NoteMode; foldable: boolean } {
  if (!o.shown) return { mode: 'full', foldable: false };
  return { mode: o.passed || o.reencounter === true ? 'collapsed' : 'full', foldable: true };
}

/** `explanation_en` split at blank lines; each paragraph renders on its own (DEN-04). A single line break stays a line (S64). */
export function noteParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, '\n').trim())
    .filter((p) => p.length > 0);
}
