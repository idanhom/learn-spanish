import { describe, expect, test } from 'vitest';
import { Queue, type Outcome } from '../../src/planner/queue';
import type { Trial } from '../../src/planner/types';

const card = (family: string, dir = 'audio_meaning', extra: Partial<Trial> = {}): Trial => ({
  key: `card:${family}:${dir}`, kind: 'card', family, format: 'recall', graded: true, cards: [`${family}:${dir}`],
  targets: [family], direction: 'audio_meaning', r: 0.5, ...extra,
});
const spacers = (n: number) => Array.from({ length: n }, (_, i) => card(`lx.sp${i}`, 'text_meaning', { r: 0.95 }));

/** Run a queue to its end; `answer` decides each outcome. */
function drain(q: Queue, answer: (t: Trial, i: number) => Outcome | boolean = () => true, limit = 500): Trial[] {
  const out: Trial[] = [];
  for (let t = q.next(); t && out.length < limit; t = q.next()) {
    const a = answer(t, out.length);
    out.push(t);
    q.record(t.key, typeof a === 'boolean' ? { correct: a } : a);
  }
  return out;
}

/** Smallest number of other trials between two trials of one family. */
function minGap(seq: readonly Trial[]): number {
  const last = new Map<string, number>();
  let min = Infinity;
  seq.forEach((t, i) => {
    const l = last.get(t.family);
    if (l !== undefined) min = Math.min(min, i - l - 1);
    last.set(t.family, i);
  });
  return min;
}

describe('queue constraints', () => {
  test('MEM-10: siblings of one lexeme keep at least 4 other trials between them', () => {
    const fams = ['lx.a', 'lx.b', 'lx.c', 'lx.d', 'lx.e', 'lx.f'];
    const trials = fams.flatMap((f) => [card(f), card(f, 'text_meaning')]);
    const seq = drain(new Queue(trials));
    expect(seq).toHaveLength(12);
    expect(minGap(seq)).toBeGreaterThanOrEqual(4);
    expect(seq.every((t) => !t.relaxed)).toBe(true);
  });

  test('MEM-10 is relaxed only when nothing else exists, and says so', () => {
    const seq = drain(new Queue([card('lx.a'), card('lx.a', 'text_meaning')]));
    expect(seq[1]?.relaxed).toContain('gap');
  });

  test('MEM-09: a failed trial returns after 4 to 10 others and the step ends on a success', () => {
    const fams = Array.from({ length: 14 }, (_, i) => `lx.w${i}`);
    let failed = false;
    const seq = drain(new Queue(fams.map((f) => card(f))), (t) => {
      if (t.family === 'lx.w2' && !failed) {
        failed = true;
        return false;
      }
      return true;
    });
    const idx = seq.map((t, i) => (t.family === 'lx.w2' ? i : -1)).filter((i) => i >= 0);
    expect(idx).toHaveLength(2);
    const between = (idx[1] as number) - (idx[0] as number) - 1;
    expect(between).toBeGreaterThanOrEqual(4);
    expect(between).toBeLessThanOrEqual(10);
  });

  test('MEM-09: spacers (r >= 0.9) fill in so a late miss still comes back', () => {
    const q = new Queue([card('lx.a'), card('lx.b')], { spacers: [...spacers(6), card('lx.low', 'text_meaning', { r: 0.5 })] });
    let missed = false;
    const seq = drain(q, (t) => {
      if (t.family === 'lx.b' && !missed) return (missed = true) && false;
      return true;
    });
    expect(seq[seq.length - 1]?.family).toBe('lx.b');
    expect(seq.filter((t) => t.spacer).every((t) => (t.r ?? 0) >= 0.9)).toBe(true);
    expect(seq.some((t) => t.family === 'lx.low')).toBe(false);
    expect(minGap(seq)).toBeGreaterThanOrEqual(4);
    expect(q.endedOnFailure).toBe(false);
  });

  test('MEM-11: a family stops after 3 correct recalls', () => {
    const trials = Array.from({ length: 6 }, (_, i) => card('lx.a', `d${i}`, { key: `k${i}` }));
    const q = new Queue(trials, { spacers: spacers(30) });
    const seq = drain(q);
    expect(seq.filter((t) => t.family === 'lx.a')).toHaveLength(3);
    expect(q.correctRecalls('lx.a')).toBe(3);
  });

  test('MEM-16: in practice sets no more than 3 trials in a row share a category', () => {
    const a = Array.from({ length: 8 }, (_, i) => card(`lx.a${i}`, 'audio_meaning', { category: 'gr.ser' }));
    const b = Array.from({ length: 3 }, (_, i) => card(`lx.b${i}`, 'audio_meaning', { category: 'gr.estar' }));
    const seq = drain(new Queue([...a, ...b], { mixCategories: true }));
    let run = 1;
    for (let i = 1; i < seq.length; i++) {
      run = seq[i]?.category === seq[i - 1]?.category ? run + 1 : 1;
      if (!seq[i]?.relaxed) expect(run).toBeLessThanOrEqual(3);
    }
  });

  test('MOT-22: after the last 10 graded trials fall below 60%, the next 2 are easy or hinted', () => {
    const hard = Array.from({ length: 6 }, (_, i) => card(`lx.h${i}`, 'audio_meaning', { r: 0.3 }));
    const easy = card('lx.easy', 'audio_meaning', { r: 0.95 });
    const q = new Queue([...hard, easy], { firstAttempts: Array(9).fill(false) });
    const first = q.next() as Trial;
    q.record(first.key, { correct: false }); // the 10th miss triggers MOT-22
    const next2 = [q.next(), q.next()] as Trial[];
    expect(next2[0]?.family).toBe('lx.easy');
    expect(next2.every((t) => (t.r ?? 0) >= 0.9 || t.hinted)).toBe(true);
  });

  test('MEM-23 low band: introductions pause and meaning cards turn into recognition within MEM-07', () => {
    const present: Trial = { key: 'p', kind: 'present', family: 'lx.new', format: 'study', graded: false, cards: [], targets: ['lx.new'] };
    const trials = [present, ...Array.from({ length: 4 }, (_, i) => card('lx.a', i % 2 ? 'audio_meaning' : 'text_meaning', { key: `a${i}`, direction: i % 2 ? 'audio_meaning' : 'text_meaning' }))];
    const q = new Queue(trials, { firstAttempts: Array(20).fill(false).map((_, i) => i < 10), spacers: spacers(20) });
    expect(q.band()).toBe('low');
    const seq = drain(q);
    expect(seq.some((t) => t.kind === 'present')).toBe(false);
    expect(q.held().map((t) => t.key)).toEqual(['p']);
    const own = seq.filter((t) => t.family === 'lx.a');
    expect(own[0]?.format).toBe('recall');
    expect(own.filter((t) => t.format === 'recall').length / own.length).toBeGreaterThanOrEqual(0.7 - 1e-9);
  });

  test('MEM-23 high band: hints are dropped', () => {
    const q = new Queue([card('lx.a')], { firstAttempts: Array(40).fill(true) });
    expect(q.band()).toBe('high');
    expect(q.next()?.hints).toBe(false);
  });

  test('MEM-10 carries across steps through `before`', () => {
    const q = new Queue([card('lx.a'), card('lx.b'), card('lx.c'), card('lx.d'), card('lx.e')], { before: ['lx.a'] });
    expect(q.next()?.family).not.toBe('lx.a');
  });
});
