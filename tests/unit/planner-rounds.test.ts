import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { lookup } from '../../src/copy';
import { newLexemes, ROUNDS, roundOf, wordsQueue } from '../../src/planner/intro';
import { Queue } from '../../src/planner/queue';
import type { Trial } from '../../src/planner/types';
import { catalogue } from '../../src/scheduler/cards';
import { computeUnlocks } from '../../src/scheduler/unlocks';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const cat = catalogue(units);
const unlocks = computeUnlocks([]);

const trial = (key: string, kind: Trial['kind']): Trial => ({ key, kind, family: key, format: kind === 'present' ? 'study' : 'recall', graded: false, cards: [], targets: [] });
const keys = (q: Queue): string[] => {
  const out: string[] = [];
  for (let t = q.next(); t; t = q.next()) {
    out.push(t.key);
    q.record(t.key, { correct: true });
  }
  return out;
};

describe('rounds (S54): screens of one kind run together', () => {
  const mixed = [trial('a', 'intro_form'), trial('b', 'intro_meaning_text'), trial('c', 'intro_form'), trial('d', 'intro_meaning_text')];

  test('among due trials the queue takes the kind just shown; without the option it keeps the file order', () => {
    expect(keys(new Queue(mixed))).toEqual(['a', 'b', 'c', 'd']);
    expect(keys(new Queue(mixed, { round: roundOf }))).toEqual(['a', 'c', 'b', 'd']);
  });

  test('a trial at its deadline breaks the round', () => {
    const q = new Queue(['a', 'b', 'c', 'd'].map((k) => trial(k, 'intro_form')), { round: roundOf });
    const first = q.next();
    q.record(first?.key ?? '', { correct: true });
    // A missed trial, asked for from now on and at the latest after one other trial.
    q.add({ ...trial('late', 'intro_meaning_text'), retry: 1 }, { window: 1 });
    expect(keys(q)).toEqual(['b', 'late', 'c', 'd']);
  });

  test('every round has a name', () => {
    for (const r of ROUNDS) expect(lookup(`session.rounds.${r}`), r).toBeDefined();
  });
});

describe('the word steps of the course, every answer right', () => {
  const steps = units.flatMap((u) => u.sessions.flatMap((s) => {
    const act = u.activities.find((a) => a.kind === 'words' && a.session === s.n);
    const lexemes = newLexemes(u, s.n);
    if (!act || !lexemes.length) return [];
    const q = wordsQueue(lexemes, act.items ?? [], { unit: u.id, cat, unlocks });
    const seq: Trial[] = [];
    for (let t = q.next(); t && seq.length < 1000; t = q.next()) {
      seq.push(t);
      q.record(t.key, { correct: true });
    }
    const switches = seq.filter((t, i) => i > 0 && roundOf(t) !== roundOf(seq[i - 1] as Trial)).length;
    let gap = Infinity;
    const last = new Map<string, number>();
    seq.forEach((t, i) => {
      const l = last.get(t.family);
      if (l !== undefined) gap = Math.min(gap, i - l - 1);
      last.set(t.family, i);
    });
    return [{ id: `${u.id} ${s.n}`, seq, lexemes, switches, gap }];
  }));

  test('L0-U03 session 1 changes task 17 times in 60 screens (33 before)', () => {
    const s = steps.find((x) => x.id === 'L0-U03 1');
    expect(s?.seq).toHaveLength(60);
    expect(s?.switches).toBeLessThanOrEqual(17);
  });

  // The figure was measured on the 13 units that existed when the rounds were built (763 then), so it is counted on those.
  const later = (id: string): boolean => id.split(' ')[0]! > 'L1-U07';

  test('over the steps of the first 13 units the task changes less than 800 times (1,409 before)', () => {
    const first = steps.filter((s) => !later(s.id));
    expect(first.length).toBeGreaterThan(50);
    expect(first.reduce((n, s) => n + s.switches, 0)).toBeLessThan(800);
  });

  test('no step of a later unit changes task more than 18 times (the usual most among the first 13)', () => {
    expect(steps.filter((s) => later(s.id) && s.switches > 18).map((s) => `${s.id}: ${s.switches}`)).toEqual([]);
  });

  test('no more than 6 steps put a word back within 4 screens (18 before; MEM-10 wants none)', () => {
    expect(steps.filter((s) => s.gap < 4).map((s) => s.id).length).toBeLessThanOrEqual(6);
  });

  test('a missed answer still comes back after 4 to 10 others (MEM-09)', () => {
    const u = units.find((x) => x.id === 'L0-U03') as Unit;
    const act = u.activities.find((a) => a.kind === 'words' && a.session === 1);
    const lexemes = newLexemes(u, 1);
    for (const missed of lexemes) {
      const q = wordsQueue(lexemes, act?.items ?? [], { unit: u.id, cat, unlocks });
      const at: number[] = [];
      let i = 0;
      for (let t = q.next(); t && i < 1000; t = q.next(), i += 1) {
        const own = t.lexeme?.id === missed.id && t.kind === 'intro_meaning_audio';
        if (own) at.push(i);
        q.record(t.key, { correct: !(own && at.length === 1) });
      }
      const between = (at[1] as number) - (at[0] as number) - 1;
      expect(between, missed.id).toBeGreaterThanOrEqual(4);
      expect(between, missed.id).toBeLessThanOrEqual(10);
    }
  });

  test('every word is still presented once and recalled 3 times (VOC-06, MEM-11)', () => {
    for (const s of steps) {
      for (const lx of s.lexemes) {
        const own = s.seq.filter((t) => t.lexeme?.id === lx.id);
        expect(own[0]?.kind, `${s.id} ${lx.id}`).toBe('present');
        expect(own.filter((t) => t.format === 'recall').length, `${s.id} ${lx.id}`).toBe(3);
      }
    }
  });
});
