import { beforeAll, describe, expect, test } from 'vitest';
import { checkCourse, ContentLoader } from '../../src/content/loader';
import type { LexiconIndex } from '../../src/content/lexicon';
import { calibration, episodeCoverage, grammarAccuracy, itemStates, skillEstimates, stateCounts, wordStateCounts } from '../../src/learner';
import { newCard } from '../../src/scheduler/fsrs';
import { rebuild } from '../../src/scheduler/replay';
import type { AppEvent } from '../../src/store/events';
import fixtureCourseRaw from '../fixtures/content/course.json';
import { stamp } from './helpers/logs';
import { DAY, T0, fixtureUnit, graded, introduce } from './helpers/planner';

const recall = (day: number, extra = {}) => graded(['lx.hola:text_meaning'], 3, T0 + day * DAY, { targets: ['lx.hola'], ...extra });

describe('item states (S15, ASM-07, MEM-01)', () => {
  const state = (events: AppEvent[], id = 'lx.hola') => itemStates(events).get(id)?.state;

  test('met on exposure, learning once a card has a review', () => {
    expect(state([stamp({ type: 'exposure', items: ['lx.hola'], source: 'episode', ref: 'ep' }, T0)])).toBe('met');
    expect(state([introduce(['lx.hola'], T0), recall(0)])).toBe('learning');
  });

  test('known: a correct recall 7 or more days after introduction and correct recalls on 3 days', () => {
    expect(state([introduce(['lx.hola'], T0), recall(0), recall(3), recall(8)])).toBe('known');
    expect(state([introduce(['lx.hola'], T0), recall(1), recall(2), recall(3)])).toBe('learning');
    expect(state([introduce(['lx.hola'], T0), recall(0), recall(8)])).toBe('learning');
  });

  test('recognition successes never count; audio cards count only at rate 1.0', () => {
    const rec = (d: number) => recall(d, { format: 'recognition' });
    expect(state([introduce(['lx.hola'], T0), rec(0), rec(3), rec(8)])).toBe('learning');
    const audio = (d: number, rate: 1 | 0.85) => graded(['lx.hola:audio_meaning'], 3, T0 + d * DAY, { targets: ['lx.hola'], rate });
    expect(state([introduce(['lx.hola'], T0), audio(0, 1), audio(3, 1), audio(8, 0.85)])).toBe('learning');
    expect(state([introduce(['lx.hola'], T0), audio(0, 1), audio(3, 1), audio(8, 1)])).toBe('known');
  });

  test('the words count holds words and phrases only, not grammar points (S15)', () => {
    const evs = [
      introduce(['lx.hola', 'ch.me-llamo'], T0), graded(['lx.hola:text_meaning'], 3, T0 + 1000, { targets: ['lx.hola'] }),
      graded(['gr.tu-usted:practice'], 3, T0 + 2000, { targets: ['gr.tu-usted', 'ch.me-llamo'], item: 'it.L0-U01.si1' }),
    ];
    const states = itemStates(evs);
    expect(states.get('gr.tu-usted')?.state).toBe('learning');
    expect(stateCounts(states)).toEqual({ met: 1, learning: 2, known: 0 });
    expect(wordStateCounts(states)).toEqual({ met: 1, learning: 1, known: 0 });
  });

  test('a place-out pass makes items met, never known (APP-18 with S15); overrides count', () => {
    const placed = stamp({ type: 'exposure', items: ['lx.hola', 'lx.si'], source: 'placeout', ref: 'L0-U01' }, T0);
    expect(stateCounts(itemStates([placed]))).toEqual({ met: 2, learning: 0, known: 0 });
    const miss = recall(8, { rating: 1 });
    const fixed = stamp({ type: 'override', review: miss.id, rating: 3, reason: 'my_answer_right' }, T0 + 8 * DAY + 1);
    expect(state([introduce(['lx.hola'], T0), recall(0), recall(3), miss])).toBe('learning');
    expect(state([introduce(['lx.hola'], T0), recall(0), recall(3), miss, fixed])).toBe('known');
  });
});

describe('skills (SLA-08, ARC-15)', () => {
  test('each skill reads only its own cards and reviews', () => {
    const listening = [0, 1, 2, 3].map((d) => graded(['lx.a:audio_meaning'], d === 0 ? 1 : 3, T0 + d * DAY, { skill: 'listening' }));
    const before = skillEstimates([], new Map(), T0);
    const after = skillEstimates(listening, rebuild(listening).cards, T0 + 4 * DAY);
    expect(after.listening.trials).toBe(4);
    expect(after.listening.ema).toBeCloseTo(1 - 0.7 ** 3, 5);
    expect(after.listening.retrievability).not.toBeNull();
    expect(after.reading).toEqual(before.reading);
    expect(after.writing).toEqual(before.writing);
    expect(after.speaking.measured).toBe(false);
  });

  test('no skill reaches the threshold on one day of evidence', () => {
    const many = Array.from({ length: 10 }, (_, i) => graded(['lx.b:text_meaning'], 3, T0 + i * 60_000, { skill: 'reading' }));
    const s = skillEstimates(many, new Map([['lx.b:text_meaning', newCard(T0)]]), T0);
    expect(s.reading.atThreshold).toBe(false);
  });

  test('grammar accuracy splits recognition and typed; spoken is not measured (GRM-24)', () => {
    const g = 'gr.tu-usted';
    const ev = [
      graded([`${g}:practice`], 3, T0, { format: 'recognition' }),
      graded([`${g}:practice`], 1, T0 + 1, { format: 'recognition' }),
      graded([`${g}:practice`], 3, T0 + 2, { format: 'recall', attempts: 2 }),
    ];
    expect(grammarAccuracy(ev, [g]).get(g)).toEqual({ recognition: { correct: 1, total: 2 }, typed: { correct: 0, total: 1 }, spoken: 'not measured' });
  });
});

describe('coverage dial (S16) and calibration (VOC-25)', () => {
  let index: LexiconIndex;
  beforeAll(async () => {
    const f = new ContentLoader(checkCourse(fixtureCourseRaw), import.meta.glob('/tests/fixtures/content/units/*.json', { import: 'default' }));
    index = await f.lexicon();
  });

  test('names count as known, unreviewed words as 0; retrievability raises the dial, never above 1', () => {
    const none = episodeCoverage(fixtureUnit, index, new Map(), T0);
    expect(none.tokens).toBeGreaterThan(0);
    expect(none.value).toBeGreaterThan(0);
    expect(none.value).toBeLessThan(0.5);
    const ids = fixtureUnit.lexicon.map((l) => l.id);
    const events = [introduce(ids, T0), ...ids.flatMap((id, i) => [0, 3, 10].map((d) => graded([`${id}:audio_meaning`], 3, T0 + d * DAY + i * 1000)))];
    const strong = episodeCoverage(fixtureUnit, index, rebuild(events).cards, T0 + 11 * DAY);
    expect(strong.value).toBeGreaterThan(none.value);
    expect(strong.value).toBeLessThanOrEqual(1);
  });

  test('predicted against actual recall over the last 7 days', () => {
    const ev = [
      graded(['lx.a:text_meaning'], 3, T0, { r: 0.9 }),
      graded(['lx.b:text_meaning'], 1, T0 + 1000, { r: 0.7 }),
      graded(['lx.c:text_meaning'], 3, T0 - 9 * DAY, { r: 0.1 }),
    ];
    const c = calibration(ev, T0 + 2 * DAY);
    expect(c.n).toBe(2);
    expect(c.predicted).toBeCloseTo(0.8);
    expect(c.actual).toBeCloseTo(0.5);
    expect(calibration([], T0).predicted).toBeNull();
  });
});
