/**
 * Per-skill estimates (SLA-08, ARC-15, APP-01) and grammar accuracies (GRM-24). Each skill reads only its own
 * evidence, so a gain in one never moves another:
 * (a) the mean current retrievability of the skill's cards (audio_meaning listening, text_meaning reading,
 *     en_es_typed and image_es writing, en_es_spoken speaking);
 * (b) an exponential moving average (alpha 0.3) of first-attempt correctness over reviews scored in that skill.
 * No "mastered" label exists (S15); `atThreshold` says both reach 0.85 with correct first attempts on 3 days, for
 * internal use only. Speaking has no scored reviews in v1, so it reads "not measured" (GRM-24).
 */
import { KNOWN_MIN_DAYS, SKILL_EMA_ALPHA, SKILL_THRESHOLD } from '../config';
import type { CardDirection } from '../content/types';
import { grammarCardId, parseCardId } from '../scheduler/cards';
import { retrievability, type Card } from '../scheduler/fsrs';
import { COPIED, isCorrect } from '../scheduler/grades';
import { sortEvents, type AppEvent, type Rating, type Skill } from '../store/events';

export const SKILLS: readonly Skill[] = ['listening', 'reading', 'speaking', 'writing'];

export const CARD_SKILL: Readonly<Record<CardDirection, Skill>> = {
  audio_meaning: 'listening', text_meaning: 'reading', en_es_typed: 'writing', image_es: 'writing', en_es_spoken: 'speaking',
};

export interface SkillEstimate {
  skill: Skill;
  /** Mean retrievability of the skill's cards; null with none */
  retrievability: number | null;
  cards: number;
  /** EMA of first-attempt correctness; null with no scored review */
  ema: number | null;
  trials: number;
  /** Scheduling days with a correct first attempt */
  correctDays: number;
  measured: boolean;
  atThreshold: boolean;
}

function effectiveRatings(events: readonly AppEvent[]): Map<string, Rating> {
  const m = new Map<string, Rating>();
  for (const e of events) if (e.type === 'override') m.set(e.review, e.rating);
  return m;
}

export function skillEstimates(events: readonly AppEvent[], cards: ReadonlyMap<string, Card>, now: number): Record<Skill, SkillEstimate> {
  const sum = new Map<Skill, { r: number; n: number }>();
  for (const [id, card] of cards) {
    const p = parseCardId(id);
    const skill = p.kind === 'lexeme' ? CARD_SKILL[p.direction as CardDirection] : undefined;
    if (!skill) continue;
    const s = sum.get(skill) ?? { r: 0, n: 0 };
    sum.set(skill, { r: s.r + retrievability(card, now), n: s.n + 1 });
  }
  const over = effectiveRatings(events);
  const ema = new Map<Skill, { v: number | null; n: number; days: Set<string> }>();
  for (const e of sortEvents(events)) {
    if (e.type !== 'review' || e.context === 'placeout' || e.check === COPIED) continue;
    const x = ema.get(e.skill) ?? { v: null, n: 0, days: new Set<string>() };
    const ok = e.attempts === 1 && isCorrect(over.get(e.id) ?? e.rating) ? 1 : 0;
    x.v = x.v === null ? ok : SKILL_EMA_ALPHA * ok + (1 - SKILL_EMA_ALPHA) * x.v;
    x.n += 1;
    if (ok) x.days.add(e.day);
    ema.set(e.skill, x);
  }
  const out = {} as Record<Skill, SkillEstimate>;
  for (const skill of SKILLS) {
    const s = sum.get(skill);
    const x = ema.get(skill);
    const r = s && s.n ? s.r / s.n : null;
    const v = x?.v ?? null;
    out[skill] = {
      skill, retrievability: r, cards: s?.n ?? 0, ema: v, trials: x?.n ?? 0, correctDays: x?.days.size ?? 0, measured: (x?.n ?? 0) > 0,
      atThreshold: r !== null && v !== null && r >= SKILL_THRESHOLD && v >= SKILL_THRESHOLD && (x?.days.size ?? 0) >= KNOWN_MIN_DAYS,
    };
  }
  return out;
}

export interface Tally {
  correct: number;
  total: number;
}

export interface GrammarAccuracy {
  recognition: Tally;
  typed: Tally;
  spoken: 'not measured';
}

/** Per grammar point: first-attempt accuracy on recognition and typed items grading its practice card (GRM-24). */
export function grammarAccuracy(events: readonly AppEvent[], grammarIds: readonly string[]): Map<string, GrammarAccuracy> {
  const over = effectiveRatings(events);
  const out = new Map<string, GrammarAccuracy>(grammarIds.map((g) => [g, { recognition: { correct: 0, total: 0 }, typed: { correct: 0, total: 0 }, spoken: 'not measured' }]));
  for (const e of events) {
    if (e.type !== 'review') continue;
    for (const g of grammarIds) {
      if (!e.cards.includes(grammarCardId(g))) continue;
      const t = (out.get(g) as GrammarAccuracy)[e.format === 'recall' ? 'typed' : 'recognition'];
      t.total += 1;
      if (e.attempts === 1 && isCorrect(over.get(e.id) ?? e.rating)) t.correct += 1;
    }
  }
  return out;
}
