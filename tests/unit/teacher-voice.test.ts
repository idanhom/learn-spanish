import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { audioKey, voicedStrings } from '../../src/audio/keys';
import { content } from '../../src/content';
import type { Grammar, Unit } from '../../src/content/types';
import { lookup } from '../../src/copy';
import { achievement, writesSpanish, type AchievementInput } from '../../src/exercises/achievement';
import { unitSessionSteps } from '../../src/planner';
import type { Trial } from '../../src/planner/types';
import { grammarPassed, grammarTrials, noteParagraphs, noteView } from '../../src/planner/grammar';
import { isFirstCheck } from '../../src/planner/progress';
import type { AppEvent, Rating, Step } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { T0, completeSession, fixtureUnit as unit, graded, sessionOf } from './helpers/planner';

const G = 'gr.tu-usted';
const DAY_MS = 86_400_000;
/** Reviews of grammar items, oldest first: `true` is right on the first attempt. */
const trials = (pattern: boolean[], start = T0): AppEvent[] =>
  pattern.map((ok, i) => graded([], ok ? 3 : 1, start + i * 60_000, { targets: [G], item: `it.g${i}` }));

describe('grammar notes (DEN-04, DEN-16, DEN-19, MEM-20)', () => {
  test('paragraphs split at blank lines and render one by one', () => {
    expect(noteParagraphs('Soy Sam.\nEs enfermera.\n\n  Spanish uses ser.  \n\n\nOne trap.')).toEqual(['Soy Sam.\nEs enfermera.', 'Spanish uses ser.', 'One trap.']);
    expect(noteParagraphs('One block only.')).toEqual(['One block only.']);
  });

  test('a point passes at 90% first-attempt accuracy over its last 10 trials', () => {
    expect(grammarPassed(trials(Array(9).fill(true)), G)).toBe(false);
    expect(grammarPassed(trials([false, ...Array(9).fill(true)]), G)).toBe(true);
    expect(grammarPassed(trials([false, false, ...Array(8).fill(true)]), G)).toBe(false);
    expect(grammarPassed(trials([false, false, false, ...Array(10).fill(true)]), G)).toBe(true);
    const second = graded([], 2, T0, { targets: [G], attempts: 2 });
    expect(grammarTrials([second], G)).toEqual([false]);
    const viaCard = graded([`${G}:practice`], 3, T0, { targets: [] });
    expect(grammarTrials([viaCard], G)).toEqual([true]);
  });

  test('an override counts as the rating it sets', () => {
    const log = trials([false, false, ...Array(8).fill(true)]);
    const first = log[0] as AppEvent;
    const over = stamp({ type: 'override', review: first.id, rating: 3, reason: 'my_answer_right' }, T0 + DAY_MS);
    expect(grammarPassed([...log, over], G)).toBe(true);
  });

  test('full until passed, collapsed after; never folded before it was shown once (MTH-19)', () => {
    expect(noteView({ shown: false, passed: true })).toEqual({ mode: 'full', foldable: false });
    expect(noteView({ shown: true, passed: false })).toEqual({ mode: 'full', foldable: true });
    expect(noteView({ shown: true, passed: true })).toEqual({ mode: 'collapsed', foldable: true });
    expect(noteView({ shown: true, passed: false, reencounter: true })).toEqual({ mode: 'collapsed', foldable: true });
  });

  test('the planner marks a grammar step whose point passed', () => {
    const step = (events: AppEvent[]) => {
      const s = unitSessionSteps(unit, sessionOf(unit, 'grammar'), { events, completedSteps: events.filter((e): e is Step => e.type === 'step'), units: [unit], seed: 's' })
        .find((x) => x.type === 'unit' && x.run.kind === 'grammar');
      return s?.type === 'unit' && s.run.kind === 'grammar' ? s.run : null;
    };
    const shown = completeSession(unit, sessionOf(unit, 'grammar'), T0);
    expect(step(shown)).toMatchObject({ collapsible: true, passed: false });
    expect(step([...shown, ...trials(Array(10).fill(true), T0 + DAY_MS)])).toMatchObject({ collapsible: true, passed: true });
  });
});

describe('the earned-achievement line (VOI-06)', () => {
  const input = (o: Partial<AchievementInput> = {}): AchievementInput => ({
    style: 'warm', format: 'recall', writes: true, item: 'it.x', rating: 3 as Rating, attempts: 1, hinted: false, events: [], trial: 0, lastAt: null, ...o,
  });
  const earlier = (rating: Rating, extra = {}) => graded([], rating, T0, { item: 'it.x', skill: 'writing', ...extra });

  test('only for Spanish the learner wrote from a prompt that did not give it (review 2026-12-14)', () => {
    // Typing the English meaning, and typing a word just heard are recall, but nothing was written from memory.
    expect(achievement(input({ writes: false }))).toBeNull();
    // An earlier meaning recall of the same word is not an earlier production: the first typed form still earns the line.
    expect(achievement(input({ events: [graded([], 3, T0, { item: 'it.x', skill: 'listening' })] }))).toBe('first');
    const trial = (o: Partial<Trial>): Trial => ({ key: 'k', kind: 'item', family: 'f', format: 'recall', graded: true, cards: [], targets: [], ...o });
    const item = (type: string, extra = {}) => ({ id: 'it.x', type, ...extra }) as unknown as NonNullable<Trial['item']>;
    expect(writesSpanish(trial({ kind: 'intro_form' }))).toBe(true);
    expect(writesSpanish(trial({ kind: 'card', direction: 'en_es_typed' }))).toBe(true);
    expect(writesSpanish(trial({ kind: 'card', direction: 'fix' }))).toBe(true);
    expect(writesSpanish(trial({ item: item('cloze') }))).toBe(true);
    expect(writesSpanish(trial({ item: item('produce') }))).toBe(true);
    expect(writesSpanish(trial({ kind: 'intro_meaning_audio' }))).toBe(false);
    expect(writesSpanish(trial({ kind: 'intro_meaning_text' }))).toBe(false);
    expect(writesSpanish(trial({ kind: 'card', direction: 'audio_meaning' }))).toBe(false);
    expect(writesSpanish(trial({ kind: 'card', direction: 'text_meaning' }))).toBe(false);
    expect(writesSpanish(trial({ item: item('dictation') }))).toBe(false);
    expect(writesSpanish(trial({ item: item('decode', { task: 'spot_word' }) }))).toBe(false);
    expect(writesSpanish(trial({ item: item('produce', { free: true }) }))).toBe(false);
    expect(writesSpanish(trial({ item: item('produce', { prompt_kind: 'question_es' }) }))).toBe(true);
  });

  test('a first production from memory, and a fixed miss', () => {
    expect(achievement(input())).toBe('first');
    expect(achievement(input({ events: [earlier(3)] }))).toBeNull();
    expect(achievement(input({ events: [earlier(3, { hinted: true })] }))).toBe('first');
    expect(achievement(input({ events: [earlier(3), earlier(1)] }))).toBe('fixed');
  });

  test('a word already written from memory in a scene is not a first (S67)', () => {
    const scene = graded([], 3, T0, { item: 'scn.T.1#a', skill: 'writing', targets: ['lx.hola', 'lx.gracias'] });
    expect(achievement(input({ targets: ['lx.hola'], events: [scene] }))).toBeNull();
    expect(achievement(input({ targets: ['lx.hola', 'lx.adios'], events: [scene] }))).toBe('first');
    expect(achievement(input({ targets: ['lx.hola'], events: [{ ...scene, hinted: true } as AppEvent] }))).toBe('first');
    // A grammar point is no word: it does not make a sentence a first or keep it from being one.
    expect(achievement(input({ targets: ['gr.tu-usted'], events: [scene] }))).toBe('first');
  });

  test('never in Brief, on recognition, after a hint or a retry, or below Good', () => {
    expect(achievement(input({ style: 'brief' }))).toBeNull();
    expect(achievement(input({ format: 'recognition' }))).toBeNull();
    expect(achievement(input({ hinted: true }))).toBeNull();
    expect(achievement(input({ attempts: 2 }))).toBeNull();
    expect(achievement(input({ rating: 2 }))).toBeNull();
  });

  test('at most once per 10 trials', () => {
    expect(achievement(input({ trial: 9, lastAt: 0 }))).toBeNull();
    expect(achievement(input({ trial: 10, lastAt: 0 }))).toBe('first');
  });
});

describe('copy and narration (VOI-09, DEN-17)', () => {
  test('mistakes are expected, said once in onboarding and once before the first unit check', () => {
    expect(lookup('welcome.mistakes')).toContain('Each mistake schedules a short review.');
    expect(lookup('unit.check_mistakes')).toContain('Each mistake schedules a short review.');
    const check = stamp({ type: 'step', unit: 'L0-U01', activity: 'check.L0-U01', kind: 'check', strand: 'output', ms: 1, completed: true, context: 'check' }, T0);
    expect(isFirstCheck([])).toBe(true);
    expect(isFirstCheck([check])).toBe(false);
  });

  let units: Unit[] = [];
  beforeAll(async () => {
    units = [...(await content.loadAll()).values()];
  });

  test('no English note text is ever voiced: only the Spanish examples have clips', () => {
    const g = unit.grammar[0] as Grammar;
    const withNote: Unit = { ...unit, grammar: [{ ...g, essence_en: 'Ask who you speak to, and the verb follows.', contrast_note_en: 'English has one you.' }] };
    const manifest = JSON.parse(readFileSync('content/audio-manifest.json', 'utf8')) as { texts: Record<string, unknown> };
    const voiced = new Set(Object.keys(manifest.texts));
    for (const u of [withNote, ...units]) {
      for (const s of voicedStrings(u)) voiced.add(s.text);
      for (const gr of u.grammar) {
        const english = [gr.title_en, gr.essence_en, gr.contrast_note_en, ...noteParagraphs(gr.explanation_en)].filter((x): x is string => !!x);
        for (const e of english) expect(voiced.has(audioKey(e)), e).toBe(false);
      }
    }
  });
});
