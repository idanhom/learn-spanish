import { beforeAll, describe, expect, test } from 'vitest';
import { checkCourse, ContentLoader } from '../../src/content/loader';
import type { Lexeme, Unit } from '../../src/content/types';
import { catalogue, directionsFor, parseCardId } from '../../src/scheduler/cards';
import { forecast, medianReviewSeconds } from '../../src/scheduler/forecast';
import { clampRetention, gradeCard, newCard, parameters } from '../../src/scheduler/fsrs';
import { AGAIN, EASY, GOOD, HARD, gradeOf, overrideRating } from '../../src/scheduler/grades';
import { computeUnlocks } from '../../src/scheduler/unlocks';
import fixtureCourseRaw from '../fixtures/content/course.json';
import { review, stamp } from './helpers/logs';

const lx = (over: Partial<Lexeme>): Lexeme => ({
  id: 'lx.x', kind: 'word', es: 'x', pos: 'noun', gloss_en: 'x', cognate: 'none', concrete: false, session: 1, ...over,
});

describe('parameters (MEM-03, MEM-04)', () => {
  test('defaults and steps', () => {
    const p = parameters();
    expect(p.request_retention).toBe(0.9);
    expect(p.maximum_interval).toBe(36500);
    expect(p.enable_fuzz).toBe(true);
    expect(p.enable_short_term).toBe(true);
    expect([...p.learning_steps]).toEqual(['1m', '10m']);
    expect([...p.relearning_steps]).toEqual(['10m']);
  });
  test('learner retention stays within 0.80 to 0.95', () => {
    expect(clampRetention(0.5)).toBe(0.8);
    expect(clampRetention(0.99)).toBe(0.95);
    expect(clampRetention(0.87)).toBe(0.87);
    expect(clampRetention(undefined)).toBe(0.9);
  });
});

describe('grade mapping (MEM-06, S14)', () => {
  test.each([
    [{ result: 'exact', attempts: 1, hinted: false }, GOOD],
    [{ result: 'variant', attempts: 1, hinted: false }, GOOD],
    [{ result: 'accent', attempts: 1, hinted: false }, GOOD],
    [{ result: 'correct', attempts: 1, hinted: false }, GOOD],
    [{ result: 'accent_critical', attempts: 1, hinted: false }, HARD],
    [{ result: 'article', attempts: 1, hinted: false }, HARD],
    [{ result: 'spelling', attempts: 1, hinted: false }, GOOD],
    [{ result: 'typo', attempts: 1, hinted: false }, GOOD],
    [{ result: 'exact', attempts: 2, hinted: false }, HARD],
    [{ result: 'exact', attempts: 1, hinted: true }, HARD],
    [{ result: 'wrong', attempts: 2, hinted: false }, AGAIN],
    [{ result: 'skip', attempts: 1, hinted: false }, AGAIN],
  ] as const)('%j is %i', (a, rating) => {
    expect(gradeOf(a)).toBe(rating);
  });
  test('overrides: Good for My answer is right, Easy only for Too easy', () => {
    expect(overrideRating('my_answer_right')).toBe(GOOD);
    expect(overrideRating('too_easy')).toBe(EASY);
  });
});

describe('card catalogue (MEM-25, VOC-07)', () => {
  test('default directions', () => {
    expect(directionsFor(lx({}))).toEqual(['audio_meaning', 'text_meaning', 'en_es_typed']);
    expect(directionsFor(lx({ image: 'openmoji:1F3E0', concrete: true }))).toEqual(['audio_meaning', 'text_meaning', 'en_es_typed', 'image_es']);
    expect(directionsFor(lx({ kind: 'chunk', speak: true }))).toEqual(['audio_meaning', 'text_meaning', 'en_es_typed', 'en_es_spoken']);
    expect(directionsFor(lx({ use: 'recognition' }))).toEqual(['audio_meaning', 'text_meaning']);
    expect(directionsFor(lx({ variant: 'es-ES' }))).toEqual(['audio_meaning', 'text_meaning']);
  });
  test('the productive core always reaches form recall', () => {
    expect(directionsFor(lx({ cards: ['audio_meaning'], freq_rank: 120 }))).toEqual(['audio_meaning', 'en_es_typed']);
    expect(directionsFor(lx({ cards: ['audio_meaning'], freq_rank: 4000 }))).toEqual(['audio_meaning']);
    expect(directionsFor(lx({ cards: ['text_meaning'], freq_rank: 50, use: 'recognition' }))).toEqual(['text_meaning']);
  });
  test('card ids parse back', () => {
    expect(parseCardId('lx.tu-pron:en_es_typed')).toEqual({ item: 'lx.tu-pron', direction: 'en_es_typed', kind: 'lexeme' });
    expect(parseCardId('gr.ser:practice')).toMatchObject({ item: 'gr.ser', kind: 'grammar' });
    expect(parseCardId('err.abc-1:fix')).toMatchObject({ item: 'abc-1', kind: 'error' });
  });

  let unit: Unit;
  beforeAll(async () => {
    const f = new ContentLoader(checkCourse(fixtureCourseRaw), import.meta.glob('/tests/fixtures/content/units/*.json', { import: 'default' }));
    const r = await f.load('L0-U01');
    if (r.status !== 'ok') throw new Error('fixture');
    unit = r.unit;
  });
  test('the fixture unit yields lexeme and grammar cards', () => {
    const cat = catalogue([unit]);
    expect(cat.get('lx.hola:audio_meaning')).toMatchObject({ kind: 'lexeme', unit: 'L0-U01' });
    for (const g of unit.grammar) expect(cat.has(`${g.id}:practice`)).toBe(true);
    const speakChunk = unit.lexicon.find((l) => l.kind === 'chunk' && l.speak);
    if (speakChunk) expect(cat.has(`${speakChunk.id}:en_es_spoken`)).toBe(true);
  });
});

describe('unlocks (MEM-25, VOC-07, MTH-08)', () => {
  const day1 = new Date(2026, 5, 1, 10).getTime();
  const day2 = new Date(2026, 5, 2, 10).getTime();
  const intro = stamp({ type: 'exposure', items: ['lx.u'], source: 'intro', ref: 'act' }, day1, 'dev-u');
  const recall = (ts: number, card = 'lx.u:text_meaning', rating: 1 | 2 | 3 | 4 = GOOD) => stamp(review([card], rating), ts, 'dev-u');

  test('recognition cards exist from introduction; nothing before it', () => {
    expect(computeUnlocks([]).isUnlocked('lx.u:audio_meaning')).toBe(false);
    expect(computeUnlocks([intro]).isUnlocked('lx.u:audio_meaning')).toBe(true);
    expect(computeUnlocks([intro]).isUnlocked('lx.u:en_es_typed')).toBe(false);
  });
  test('form recall needs 2 meaning recalls and a recognition success on a later day', () => {
    const sameDay = [intro, recall(day1 + 60_000), recall(day1 + 120_000)];
    expect(computeUnlocks(sameDay).isUnlocked('lx.u:en_es_typed')).toBe(false);
    const later = [...sameDay, recall(day2, 'lx.u:audio_meaning')];
    const u = computeUnlocks(later);
    expect(u.isUnlocked('lx.u:en_es_typed')).toBe(true);
    expect(u.isUnlocked('lx.u:en_es_spoken')).toBe(true);
    expect(u.isUnlocked('lx.u:image_es')).toBe(false);
    expect(computeUnlocks([...later, recall(day2 + 60_000, 'lx.u:en_es_typed')]).isUnlocked('lx.u:image_es')).toBe(true);
  });
  test('wrong answers do not count; an override to Good does', () => {
    const w1 = recall(day1 + 60_000, 'lx.u:text_meaning', AGAIN);
    const pick = stamp(review(['lx.u:audio_meaning'], GOOD, { format: 'recognition' }), day2, 'dev-u');
    const log = [intro, w1, recall(day1 + 120_000), pick];
    expect(computeUnlocks(log).isUnlocked('lx.u:en_es_typed')).toBe(false);
    const o = stamp({ type: 'override', review: w1.id, rating: 3, reason: 'my_answer_right' }, day2 + 1000, 'dev-u');
    expect(computeUnlocks([...log, o]).isUnlocked('lx.u:en_es_typed')).toBe(true);
  });
  test('grammar and error cards are open', () => {
    expect(computeUnlocks([]).isUnlocked('gr.x:practice')).toBe(true);
    expect(computeUnlocks([]).isUnlocked('err.e1:fix')).toBe(true);
  });
});

describe('forecast (S17, MEM-03)', () => {
  const now = new Date(2026, 5, 10, 12).getTime();
  test('no cards, no reviews', () => {
    const f = forecast([], 0, now);
    expect(f).toHaveLength(7);
    expect(f.every((d) => d.reviews === 0 && d.minutes === 0)).toBe(true);
  });
  test('a due card is reviewed today; minutes use median seconds plus 4', () => {
    const due = gradeCard(gradeCard(newCard(now - 10 * 86_400_000), now - 10 * 86_400_000, GOOD, 0.9), now - 10 * 86_400_000 + 600_000, GOOD, 0.9);
    const f = forecast([due], 0, now, { secondsPerReview: 8 });
    expect(f[0]?.reviews).toBe(1);
    expect(f[0]?.minutes).toBeCloseTo(12 / 60);
  });
  test('new cards add load on later days only', () => {
    const f = forecast([], 10, now);
    expect(f[0]?.reviews).toBe(0);
    expect(f.reduce((n, d) => n + d.reviews, 0)).toBeGreaterThanOrEqual(10);
  });
  test('higher retention means more reviews', () => {
    const sum = (r: number) => forecast([], 40, now, { retention: r, days: 30 }).reduce((n, d) => n + d.reviews, 0);
    expect(sum(0.95)).toBeGreaterThan(sum(0.8));
  });
  test('median seconds over the last reviews, 10 with none', () => {
    expect(medianReviewSeconds([])).toBe(10);
    const rs = [3000, 5000, 9000].map((ms, i) => stamp(review(['lx.a:text_meaning'], GOOD, { ms }), now + i, 'dev-f'));
    expect(medianReviewSeconds(rs)).toBe(5);
  });
});
