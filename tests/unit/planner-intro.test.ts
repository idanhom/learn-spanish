import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { formAnswers, introBatches, newLexemes, presentation, recognitionOptions, wordsQueue } from '../../src/planner/intro';
import type { Queue } from '../../src/planner/queue';
import type { Trial } from '../../src/planner/types';
import { catalogue } from '../../src/scheduler/cards';
import { computeUnlocks } from '../../src/scheduler/unlocks';
import fixture from '../fixtures/content/units/L0-U01.json';

const unit = fixture as unknown as Unit;
const cat = catalogue([unit]);
const unlocks = computeUnlocks([]);
const words = unit.activities.find((a) => a.id === 'act.L0-U01.words');
const spacers = (n: number): Trial[] => Array.from({ length: n }, (_, i) => ({
  key: `sp${i}`, kind: 'card', family: `lx.old${i}`, format: 'recall', graded: true, cards: [`lx.old${i}:text_meaning`], targets: [`lx.old${i}`], r: 0.97,
}));

function drain(q: Queue, answer: (t: Trial) => boolean = () => true): Trial[] {
  const out: Trial[] = [];
  for (let t = q.next(); t && out.length < 1000; t = q.next()) {
    out.push(t);
    q.record(t.key, { correct: answer(t) });
  }
  return out;
}

const RETRIEVAL = new Set(['intro_recognition', 'intro_meaning_audio', 'intro_meaning_text', 'intro_form']);

describe('lexicon cards and the introduction sequence (item 7)', () => {
  const lexemes = newLexemes(unit, 1);

  test('the session takes its lexemes in file order, in batches of 4', () => {
    expect(lexemes.length).toBe(unit.lexicon.filter((l) => l.session === 1).length);
    const b = introBatches(lexemes);
    expect(b.every((x, i) => x.length === 4 || i === b.length - 1)).toBe(true);
  });

  test('VOC-08, MTH-08: the presentation shows the form with article, the gloss inline and plays audio twice', () => {
    const senora = lexemes.find((l) => l.id === 'lx.senora');
    if (!senora) throw new Error('fixture changed');
    const p = presentation(senora);
    expect(p.es.startsWith(`${senora.article ?? ''} `)).toBe(true);
    expect(p.gloss_en).toBe(senora.gloss_en);
    expect(p.audioPlays).toBe(2);
    expect(formAnswers(senora)[0]).toBe(p.es);
  });

  test('recognition offers the gloss and 3 other session glosses, seeded', () => {
    const lx = lexemes[0];
    if (!lx) throw new Error('fixture changed');
    const a = recognitionOptions(lx, lexemes, 'seed');
    expect(a.options).toHaveLength(4);
    expect(new Set(a.options).size).toBe(4);
    expect(a.options[a.answer]).toBe(lx.gloss_en);
    expect(recognitionOptions(lx, lexemes, 'seed')).toEqual(a);
  });

  test('MEM-14, VOC-06, MEM-11: present, then retrieval, recall by the third encounter, 3 recalls, then stop', () => {
    const q = wordsQueue(lexemes, words?.items ?? [], { unit: unit.id, cat, unlocks, queue: { spacers: spacers(40) } });
    const seq = drain(q);
    for (const lx of lexemes) {
      const own = seq.filter((t) => t.lexeme?.id === lx.id);
      expect(own[0]?.kind, lx.id).toBe('present');
      expect(own.filter((t) => t.kind === 'present')).toHaveLength(1);
      expect(RETRIEVAL.has(own[1]?.kind ?? '')).toBe(true);
      expect(own[2]?.format).toBe('recall');
      expect(own.filter((t) => t.format === 'recall')).toHaveLength(3);
      const form = own.find((t) => t.kind === 'intro_form');
      expect(form?.cards).toEqual([]);
    }
  });

  test('MEM-10 and MTH-02 hold with spacers available: no relaxed trial, retrievals spread out', () => {
    const q = wordsQueue(lexemes, words?.items ?? [], { unit: unit.id, cat, unlocks, queue: { spacers: spacers(40) } });
    const seq = drain(q);
    expect(seq.filter((t) => t.relaxed?.includes('gap'))).toEqual([]);
    const last = new Map<string, number>();
    seq.forEach((t, i) => {
      const l = last.get(t.family);
      if (l !== undefined) expect(i - l - 1, t.key).toBeGreaterThanOrEqual(4);
      last.set(t.family, i);
    });
    // The later re-prompts come later: about 8 and 16 trials.
    for (const lx of lexemes) {
      const at = (kind: string) => seq.findIndex((t) => t.lexeme?.id === lx.id && t.kind === kind);
      expect(at('intro_meaning_text') - at('intro_meaning_audio')).toBeGreaterThanOrEqual(5);
      expect(at('intro_form') - at('intro_meaning_text')).toBeGreaterThanOrEqual(9);
    }
  });

  test('the activity items follow the introduction of the words they use', () => {
    const q = wordsQueue(lexemes, words?.items ?? [], { unit: unit.id, cat, unlocks, queue: { spacers: spacers(40) } });
    const seq = drain(q);
    const w3 = seq.findIndex((t) => t.item?.id === 'it.L0-U01.w3');
    const present = seq.findIndex((t) => t.key === 'present:lx.senora');
    expect(w3).toBeGreaterThan(present);
    expect(seq.filter((t) => t.kind === 'item')).toHaveLength(words?.items?.length ?? 0);
  });

  test('a missed recognition comes back after 4 to 10 trials and the step still ends on a success', () => {
    let missed = false;
    const q = wordsQueue(lexemes, [], { unit: unit.id, cat, unlocks, queue: { spacers: spacers(40) } });
    const seq = drain(q, (t) => {
      if (t.kind === 'intro_recognition' && t.lexeme?.id === 'lx.senor' && !missed) return !(missed = true);
      return true;
    });
    const idx = seq.map((t, i) => (t.kind === 'intro_recognition' && t.lexeme?.id === 'lx.senor' ? i : -1)).filter((i) => i >= 0);
    expect(idx).toHaveLength(2);
    const between = (idx[1] as number) - (idx[0] as number) - 1;
    expect(between).toBeGreaterThanOrEqual(4);
    expect(between).toBeLessThanOrEqual(10);
    expect(q.endedOnFailure).toBe(false);
  });

  test('without spacers or other material the queue still finishes and marks what it relaxed', () => {
    const two = lexemes.slice(0, 2);
    const q = wordsQueue(two, [], { unit: unit.id, cat, unlocks });
    const seq = drain(q);
    expect(seq.filter((t) => t.kind === 'present')).toHaveLength(2);
    expect(seq.some((t) => t.relaxed?.includes('gap'))).toBe(true);
  });
});
