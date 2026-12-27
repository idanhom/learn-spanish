import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { plan, planContext, stepQueue } from '../../src/planner';
import { formAnswers, introBatches, newLexemes, presentation, recognitionOptions, takenIn, wordsQueue } from '../../src/planner/intro';
import type { Queue } from '../../src/planner/queue';
import type { SessionStep, Trial } from '../../src/planner/types';
import { catalogue } from '../../src/scheduler/cards';
import { computeUnlocks } from '../../src/scheduler/unlocks';
import fixture from '../fixtures/content/units/L0-U01.json';
import { stamp } from './helpers/logs';
import { DAY, HOUR, T0, completeSession, graded } from './helpers/planner';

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

describe('a stop between two batches, and the rest of the words on another day (S80)', () => {
  const lexemes = newLexemes(unit, 1);
  const ACT = 'act.L0-U01.words';
  const first = lexemes.slice(0, 4).map((l) => l.id);
  const intro = (items: string[], ref: string, ts: number) => stamp({ type: 'exposure', items, source: 'intro', ref }, ts);

  test('the queue marks the moment a batch has passed its recognition and the next one opens', () => {
    expect(lexemes.length).toBeGreaterThan(4);
    const q = wordsQueue(lexemes, [], { unit: unit.id, cat, unlocks, queue: { spacers: spacers(40) } });
    const marks: number[] = [];
    const presented = new Set<string>();
    for (let t = q.next(), n = 0; t && n < 1000; t = q.next(), n++) {
      if (t.kind === 'present' && t.lexeme) presented.add(t.lexeme.id);
      q.record(t.key, { correct: true });
      if (q.batchEnd) {
        marks.push(presented.size);
        q.batchEnd = false;
      }
    }
    // One mark per batch but the last. The whole first batch has been presented by then, and words are left: a word
    // of the next batch may already have filled a gap, so the count can be past 4.
    expect(marks).toHaveLength(introBatches(lexemes).length - 1);
    expect(marks[0]).toBeGreaterThanOrEqual(4);
    expect(marks[0]).toBeLessThan(lexemes.length);
  });

  const answered = (ids: string[], ts: number) => ids.map((id, i) => graded([`${id}:audio_meaning`], 3, ts + i));

  test('a word is done once this step has presented it and asked it; a scene slip or a bare presentation is not enough', () => {
    const [a, b, c, d] = lexemes.slice(4).map((l) => l.id) as [string, string, string, string];
    const log = [
      intro(first, ACT, T0), ...answered(first, T0 + 10),
      // Shown early to fill a gap, and the learner stopped before it was asked.
      intro([a], ACT, T0 + 20),
      // Shown on a scene's slip and answered there: the words step has not presented it.
      intro([b], 'scn.L0-U01.sign', T0 + 30), ...answered([b], T0 + 40),
      // Answered in a scene before this step presented it.
      ...answered([c], T0 + 50), intro([c], ACT, T0 + 60),
    ];
    expect([...takenIn(log, ACT)].sort()).toEqual([...first].sort());
    expect(takenIn(log, ACT).has(d)).toBe(false);
  });

  test('a lesson taken up again presents the words it is not done with, and asks no first recall of the others', () => {
    const done = completeSession(unit, 1, T0 - HOUR).slice(0, 2);
    const at = T0 - HOUR + 5 * 60_000;
    const events = [...done, intro(first, ACT, at), ...answered(first, at + 60_000), intro([lexemes[4]?.id as string], ACT, at + 120_000)];
    const now = T0 + DAY;
    const ctx = planContext({ now, events, units: [unit], classic: true });
    const step = plan(ctx.input, ctx).steps.find((s) => s.type === 'unit' && s.activity.id === ACT);
    expect(step).toBeDefined();
    const seq = drain(stepQueue(step as SessionStep, ctx) as Queue);
    const shown = seq.filter((t) => t.kind === 'present').map((t) => t.lexeme?.id);
    expect(shown).toEqual(lexemes.slice(4).map((l) => l.id));
    expect(seq.some((t) => t.kind.startsWith('intro_') && first.includes(t.lexeme?.id ?? ''))).toBe(false);
  });

  test('a words step that was finished and is opened again presents its words again (a lesson opened twice in a preview)', () => {
    const all = lexemes.map((l) => l.id);
    const fresh = planContext({ now: T0, events: [], units: [unit], classic: true });
    const step = plan(fresh.input, fresh).steps.find((s) => s.type === 'unit' && s.activity.id === ACT);
    expect(step).toBeDefined();
    const finished = completeSession(unit, 1, T0).filter((e) => e.type === 'step' && e.activity === ACT);
    expect(finished).toHaveLength(1);
    const events = [intro(all, ACT, T0 - 2000), ...answered(all, T0 - 1000), ...finished];
    const ctx = planContext({ now: T0 + HOUR, events, units: [unit], classic: true });
    const shown = drain(stepQueue(step as SessionStep, ctx) as Queue).filter((t) => t.kind === 'present').map((t) => t.lexeme?.id);
    expect(shown).toEqual(all);
  });
});
