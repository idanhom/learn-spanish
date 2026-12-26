/**
 * The introduction sequence of a `words` step (mechanics "Cards from the lexicon"; MEM-14, VOC-06, VOC-08, MTH-08,
 * MTH-02, MEM-11), in batches of 4 new lexemes of the session:
 * 1. present once: Spanish with article, image if any, gloss inline, `function_en` for chunks, example; audio twice;
 * 2. next encounter, at least 4 trials later: recognition, hear the clip and pick the meaning from 4;
 * 3. typed meaning recall from audio, then from text, at gaps of about 4 and 8 trials;
 * 4. after 2 correct meaning recalls, one in-session form recall (logged with its targets, grades no card), about
 *    16 trials later; recognition-only items get a third meaning recall instead.
 * The item stops after 3 correct recalls (MEM-11), so each new item gets 3 recall-format retrievals (VOC-06).
 * The next batch is presented once every item of the current batch has passed recognition; until then its
 * presentations, and the activity's own items, are fillers that run only when nothing else can (MEM-10).
 * Screens of one kind run together as a named round (S54), as far as these gaps allow.
 */
import { INTRO_AUDIO_PLAYS, INTRO_BATCH, INTRO_OPTIONS, INTRO_TWICE_NOTE_UNTIL, QUEUE_MIN_GAP, REPROMPT_GAPS } from '../config';
import { seededRng, shuffle } from '../core/rng';
import type { CardDirection, Item, Lexeme, Unit, UnitId } from '../content/types';
import { cardId, directionsFor, isRecognitionOnly } from '../scheduler/cards';
import type { UnlockState } from '../scheduler/unlocks';
import type { AppEvent } from '../store/events';
import { Queue, type Outcome, type QueueOptions } from './queue';
import { itemTrial, type Catalogue } from './trials';
import type { Trial, TrialKind } from './types';

/** The session's new lexemes: the unit's lexicon entries with `session == n`, in file order. */
export function newLexemes(unit: Unit, n: number): Lexeme[] {
  return unit.lexicon.filter((l) => l.session === n);
}

/**
 * The words a words step is done with (S80): presented by it, and answered at least once since. Each present card
 * writes an intro exposure with the step's activity as its `ref`, so a word a scene has shown on its slip is none of
 * them. The step shows a word of the next batch early to fill a gap, so at a stop some words are presented and not
 * yet asked: those are presented again when the step is taken up, the others go on in the reviews.
 */
export function takenIn(events: readonly AppEvent[], activity: string): Set<string> {
  const shown = new Map<string, number>();
  const out = new Set<string>();
  for (const e of events) {
    if (e.type === 'exposure' && e.source === 'intro' && e.ref === activity) e.items.forEach((id) => shown.has(id) || shown.set(id, e.ts));
    else if (e.type === 'review') {
      for (const c of e.cards) {
        const id = c.slice(0, c.lastIndexOf(':'));
        if ((shown.get(id) ?? Infinity) <= e.ts) out.add(id);
      }
    }
  }
  return out;
}

export function introBatches(lexemes: readonly Lexeme[]): Lexeme[][] {
  const out: Lexeme[][] = [];
  for (let i = 0; i < lexemes.length; i += INTRO_BATCH) out.push(lexemes.slice(i, i + INTRO_BATCH));
  return out;
}

/** What the present screen shows (VOC-08, MTH-08, MEM-17, MEM-18). */
export interface Presentation {
  id: string;
  /** With its article for nouns (GRM-01) */
  es: string;
  gloss_en: string;
  image?: string;
  function_en?: string;
  example?: { es: string; en: string };
  audioPlays: number;
}

export function presentation(lx: Lexeme): Presentation {
  const p: Presentation = { id: lx.id, es: lx.article ? `${lx.article} ${lx.es}` : lx.es, gloss_en: lx.gloss_en, audioPlays: INTRO_AUDIO_PLAYS };
  if (lx.image) p.image = lx.image;
  if (lx.kind === 'chunk' && lx.function_en) p.function_en = lx.function_en;
  if (lx.example) p.example = lx.example;
  return p;
}

/** Pick-the-meaning options: the gloss and up to 3 other session glosses, seeded (mechanics step 2). */
export function recognitionOptions(lx: Lexeme, pool: readonly Lexeme[], seed: string): { options: string[]; answer: number } {
  const others = [...new Set(pool.filter((p) => p.id !== lx.id && p.gloss_en !== lx.gloss_en).map((p) => p.gloss_en))];
  const rng = seededRng(`${seed}:${lx.id}`);
  const options = shuffle([lx.gloss_en, ...shuffle(others, rng).slice(0, INTRO_OPTIONS - 1)], rng);
  return { options, answer: options.indexOf(lx.gloss_en) };
}

/** Accepted answers for the in-session form recall: the Spanish with its article for nouns. */
/** True until the learner has met the first few new words: the one-line helps of a card still show (S29). */
export function firstWords(events: readonly { type: string; source?: unknown }[]): boolean {
  return events.filter((e) => e.type === 'exposure' && e.source === 'intro').length < INTRO_TWICE_NOTE_UNTIL;
}

export function formAnswers(lx: Lexeme): string[] {
  return lx.article ? [`${lx.article} ${lx.es}`] : [lx.es];
}

function meaningCard(lx: Lexeme, prefer: CardDirection): string[] {
  const dirs = directionsFor(lx);
  const d = dirs.includes(prefer) ? prefer : dirs.find((x) => x === 'audio_meaning' || x === 'text_meaning');
  return d ? [cardId(lx.id, d)] : [];
}

export function introTrial(lx: Lexeme, kind: TrialKind, unit: UnitId): Trial {
  const base = { key: `${kind}:${lx.id}`, kind, family: lx.id, targets: [lx.id], lexeme: lx, unit, fresh: true, context: 'lesson' as const };
  switch (kind) {
    case 'present':
      return { ...base, format: 'study', graded: false, cards: [] };
    case 'intro_recognition':
      return { ...base, format: 'recognition', graded: true, cards: meaningCard(lx, 'audio_meaning') };
    case 'intro_meaning_audio':
      return { ...base, format: 'recall', graded: true, cards: meaningCard(lx, 'audio_meaning') };
    case 'intro_meaning_text':
      return { ...base, format: 'recall', graded: true, cards: meaningCard(lx, 'text_meaning') };
    default:
      return { ...base, kind: 'intro_form', format: 'recall', graded: true, cards: [] };
  }
}

/** The rounds of a words step, by what the learner does; their names are `session.rounds.*` (S54). */
export const ROUNDS = ['new', 'pick', 'meaning', 'spanish', 'use'] as const;
export type Round = (typeof ROUNDS)[number];

export function roundOf(t: Trial): Round {
  switch (t.kind) {
    case 'present':
      return 'new';
    case 'intro_recognition':
    case 'contrast':
      return 'pick';
    case 'intro_meaning_audio':
    case 'intro_meaning_text':
      return 'meaning';
    case 'intro_form':
      return 'spanish';
    case 'card':
      // A review of an older word between the new ones belongs to the round it looks like.
      if (t.item) return 'use';
      if (t.direction === 'audio_meaning' || t.direction === 'text_meaning') return t.format === 'recognition' ? 'pick' : 'meaning';
      return 'spanish';
    default:
      return 'use';
  }
}

export interface WordsStepOptions {
  unit: UnitId;
  cat: Catalogue;
  unlocks: UnlockState;
  queue?: Omit<QueueOptions, 'onRecord' | 'eligible'>;
  /** Carriers of a wrong prediction (GAM-11): one extra retrieval each, right after its introduction */
  carriers?: ReadonlySet<string> | undefined;
}

/** The queue of a `words` step: the introduction sequence, then the activity's items. */
export function wordsQueue(lexemes: readonly Lexeme[], items: readonly Item[], o: WordsStepOptions): Queue {
  const batches = introBatches(lexemes);
  const batchOf = new Map<string, number>();
  batches.forEach((b, i) => b.forEach((l) => batchOf.set(l.id, i)));
  const fresh = new Set(lexemes.map((l) => l.id));
  const presented = new Set<string>();
  const recognised = new Set<string>();
  const meaning = new Map<string, number>();
  const steps = new Map<string, number>();
  let current = 0;

  const onRecord = (q: Queue, t: Trial, out: Outcome) => {
    const lx = t.lexeme;
    // A carrier's extra retrieval (GAM-11) sits outside the sequence: it schedules nothing after it.
    if (lx && t.kind === 'present' && o.carriers?.has(lx.id)) {
      q.add({ ...introTrial(lx, 'intro_recognition', o.unit), key: `carrier:${lx.id}` }, { gap: QUEUE_MIN_GAP + 2, window: 3, early: 1 });
    }
    if (lx && t.kind !== 'item' && t.kind !== 'card' && !t.key.startsWith('carrier:')) {
      const next = (kind: TrialKind, gap: number) => {
        const n = (steps.get(lx.id) ?? 0) + 1;
        steps.set(lx.id, n);
        const half = Math.floor(gap / 2);
        q.add({ ...introTrial(lx, kind, o.unit), key: `${kind}:${lx.id}:${n}` }, { gap, window: Math.max(2, half), early: half });
      };
      if (t.kind === 'present') {
        presented.add(lx.id);
        next('intro_recognition', QUEUE_MIN_GAP);
      } else if (out.correct && t.kind === 'intro_recognition') {
        recognised.add(lx.id);
        next('intro_meaning_audio', REPROMPT_GAPS[0]);
      } else if (out.correct && (t.kind === 'intro_meaning_audio' || t.kind === 'intro_meaning_text')) {
        const n = (meaning.get(lx.id) ?? 0) + 1;
        meaning.set(lx.id, n);
        if (n === 1) next('intro_meaning_text', REPROMPT_GAPS[1]);
        else if (n === 2) next(isRecognitionOnly(lx) ? 'intro_meaning_audio' : 'intro_form', REPROMPT_GAPS[2]);
      }
    }
    // The next batch opens once the current one has passed recognition.
    while (current < batches.length - 1 && (batches[current] ?? []).every((l) => recognised.has(l.id))) {
      current += 1;
      q.batchEnd = true;
      const ids = new Set((batches[current] ?? []).map((l) => l.id));
      q.promote((x) => x.kind === 'present' && ids.has(x.family));
    }
    // The activity's items follow the introduction.
    if (!q.pendingTrials().some((x) => x.kind !== 'item')) q.promote((x) => x.kind === 'item');
  };

  const eligible = (t: Trial) => t.kind !== 'item' || t.targets.every((x) => !fresh.has(x) || presented.has(x));
  const q = new Queue([], { round: roundOf, ...(o.queue ?? {}), onRecord, eligible });
  for (const lx of lexemes) q.add(introTrial(lx, 'present', o.unit), { filler: (batchOf.get(lx.id) ?? 0) > 0 });
  for (const item of items) {
    q.add(itemTrial(item, { unit: o.unit, cat: o.cat, unlocks: o.unlocks, context: 'lesson' }), { filler: lexemes.length > 0 });
  }
  return q;
}
