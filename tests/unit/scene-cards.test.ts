/**
 * S67 as amended by S79: a typed answer in a scene counts for the reviews of its words. One card per word in a run
 * of the scene and in a day, the same card again on a miss; a wrong answer misses only the words that are not in it;
 * a retry after the repair line is a second attempt; a first try copied from the line in sight grades nothing; a
 * finished scene is the first study of its grammar notes and of the conversation of its session.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { reencountersDue } from '../../src/planner/reencounter';
import { gradedBefore, gradedInRun, holdsAnswer, missedTargets, sceneCards, triesAt } from '../../src/scene/cards';
import { COPIED, gradeTyped } from '../../src/scene/hint';
import { rebuild } from '../../src/scheduler/replay';
import { computeUnlocks } from '../../src/scheduler/unlocks';
import type { AppEvent, EventInput, Rating, Step } from '../../src/store/events';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 15);
let seq = 0;
const at = (e: EventInput, ts: number): AppEvent => ({ id: `e${++seq}`, dev: 'd', seq, ts, day: new Date(ts).toISOString().slice(0, 10), ...e }) as AppEvent;
const intro = (items: string[], ts = T0) => at({ type: 'exposure', items, source: 'intro', ref: 'scn.T.1' }, ts);
const review = (beat: string, cards: string[], rating: Rating, ts: number, scene = 'scn.T.1') => at({
  type: 'review', item: `${scene}#${beat}`, unit: 'T', targets: ['lx.hola'], cards, rating, ms: 4000, format: 'recall', skill: 'writing', attempts: 1,
  hinted: false, check: rating === 1 ? 'wrong' : 'correct', rate: 1, captions: true, context: 'lesson',
}, ts);
const turn = (beat: string, ts: number, scene = 'scn.T.1') => at({ type: 'turn', dialogue: scene, node: beat, level: 'free', input: 'typed', text: 'x', intent: 'said', attempt: 1 }, ts);
const done = (ts: number, scene = 'scn.T.1') => at({ type: 'step', unit: 'T', n: 1, activity: scene, kind: 'scene', strand: 'output', ms: 1, completed: true, context: 'replay' }, ts);

const ALL = ['lx.hola:audio_meaning', 'lx.hola:text_meaning', 'lx.hola:en_es_typed', 'lx.adios:audio_meaning', 'lx.adios:text_meaning'];
const cat = { has: (id: string) => ALL.includes(id) };
const day = (ts: number) => new Date(ts).toISOString().slice(0, 10);
const cards = (targets: string[], events: AppEvent[], rating: Rating = 3, byEar = false) =>
  sceneCards(targets, { cat, unlocks: computeUnlocks(events), graded: gradedBefore('scn.T.1', events, day(T0)), rating, byEar });

describe('the cards a typed scene answer grades', () => {
  test('the first answer grades the meaning card of each word it recalls', () => {
    expect(cards(['lx.hola', 'lx.adios'], [intro(['lx.hola', 'lx.adios'])])).toEqual(['lx.hola:text_meaning', 'lx.adios:text_meaning']);
  });

  test('a detail written down by ear grades the card that is heard', () => {
    expect(cards(['lx.hola'], [intro(['lx.hola'])], 3, true)).toEqual(['lx.hola:audio_meaning']);
  });

  test('a second answer in the same run grades no card: one card per word and run', () => {
    const one = [intro(['lx.hola']), review('a', ['lx.hola:text_meaning'], 3, T0 + 1)];
    expect(cards(['lx.hola'], one)).toEqual([]);
    expect(cards(['lx.hola'], one, 3, true)).toEqual([]);
  });

  test('a miss after a right answer grades the same card, once', () => {
    const one = [intro(['lx.hola']), review('a', ['lx.hola:text_meaning'], 3, T0 + 1)];
    expect(cards(['lx.hola'], one, 1)).toEqual(['lx.hola:text_meaning']);
    const missed = [...one, review('c', ['lx.hola:text_meaning'], 1, T0 + 3)];
    expect(cards(['lx.hola'], missed, 1)).toEqual([]);
    expect(cards(['lx.hola'], missed)).toEqual([]);
  });

  test('a word graded today in the review step is not graded again by the scene, but a miss still counts', () => {
    const evs = [intro(['lx.hola'], T0 - DAY), at({ ...review('x', ['lx.hola:audio_meaning'], 3, T0), item: 'lx.hola', context: 'review' } as EventInput, T0)];
    expect(cards(['lx.hola'], evs)).toEqual([]);
    expect(cards(['lx.hola'], evs, 1)).toEqual(['lx.hola:audio_meaning']);
  });

  test('a replay on the same day grades nothing again, the next day it does', () => {
    const run1 = [intro(['lx.hola']), review('a', ['lx.hola:text_meaning'], 3, T0 + 1), done(T0 + 2)];
    expect(cards(['lx.hola'], run1)).toEqual([]);
    expect(sceneCards(['lx.hola'], { cat, unlocks: computeUnlocks(run1), graded: gradedBefore('scn.T.1', run1, day(T0 + DAY)), rating: 3, byEar: false })).toEqual(['lx.hola:text_meaning']);
  });

  test('a second try at a beat grades no card: the first try did', () => {
    expect(sceneCards(['lx.hola'], { cat, unlocks: computeUnlocks([intro(['lx.hola'])]), graded: new Map(), rating: 2, byEar: false, retry: true })).toEqual([]);
  });

  test('a wrong answer misses only the words that are not in it', () => {
    const forms = (id: string) => ({ 'lx.no': ['no'], 'lx.señor': ['señor'], 'lx.ser': ['ser', 'soy', 'es'], 'ch.buenas-tardes': ['buenas tardes'] })[id] ?? [];
    expect(missedTargets(['lx.no', 'lx.señor'], 'No, senor', forms)).toEqual([]);
    expect(missedTargets(['lx.no', 'lx.señor'], '¡No!', forms)).toEqual(['lx.señor']);
    expect(missedTargets(['ch.buenas-tardes', 'lx.ser'], 'Buenas. Soy yo', forms)).toEqual(['ch.buenas-tardes']);
    expect(missedTargets(['lx.no', 'lx.otro'], 'what?', forms)).toEqual(['lx.no', 'lx.otro']);
  });

  test('a word that was never introduced, and a grammar point, grade nothing', () => {
    expect(cards(['lx.hola', 'gr.tu-usted'], [])).toEqual([]);
    expect(cards(['gr.tu-usted'], [intro(['lx.hola'])])).toEqual([]);
  });

  test('once the typed card is open, typing the word grades it first', () => {
    const evs = [intro(['lx.hola']), review('a', ['lx.hola:text_meaning'], 3, T0 + 1), review('b', ['lx.hola:audio_meaning'], 3, T0 + 2), done(T0 + 3),
      review('a', ['lx.hola:text_meaning'], 3, T0 + DAY, 'scn.T.2'), done(T0 + DAY + 1, 'scn.T.2')];
    expect(sceneCards(['lx.hola'], { cat, unlocks: computeUnlocks(evs), graded: gradedBefore('scn.T.3', evs, day(T0 + 2 * DAY)), rating: 3, byEar: false })).toEqual(['lx.hola:en_es_typed']);
  });

  test('a new run of the scene starts again', () => {
    const evs = [intro(['lx.hola']), review('a', ['lx.hola:text_meaning'], 3, T0 + 1), done(T0 + 2)];
    expect(gradedInRun('scn.T.1', evs).size).toBe(0);
    expect(gradedInRun('scn.T.1', evs.slice(0, 2)).get('lx.hola:text_meaning')).toBe(3);
  });

  test('the scheduler sees the answer: the card has its first review', () => {
    const evs = [intro(['lx.hola']), review('a', ['lx.hola:text_meaning'], 3, T0 + 1)];
    const state = rebuild(evs);
    expect(state.cards.get('lx.hola:text_meaning')?.reps).toBe(1);
    expect(state.cards.has('lx.hola:audio_meaning')).toBe(false);
  });
});

describe('a second try at a beat', () => {
  test('earlier tries are the turns at this beat in the open run', () => {
    expect(triesAt('scn.T.1', 'a', [turn('a', T0)])).toBe(1);
    expect(triesAt('scn.T.1', 'a', [turn('a', T0), turn('b', T0 + 1)])).toBe(1);
    expect(triesAt('scn.T.1', 'a', [turn('a', T0), done(T0 + 1)])).toBe(0);
    expect(triesAt('scn.T.1', 'a', [turn('a', T0, 'scn.T.2')])).toBe(0);
  });

  test('an answer that moved the story on is no earlier try: the question came round again', () => {
    // A hub that the story returns to: the first line asked there was taken, and a new one is asked now.
    const moved = (text: string) => text === 'x';
    expect(triesAt('scn.T.1', 'a', [turn('a', T0)], moved)).toBe(0);
    expect(triesAt('scn.T.1', 'a', [turn('a', T0), { ...turn('a', T0 + 1), text: 'zzz' } as AppEvent], moved)).toBe(1);
    expect(triesAt('scn.T.1', 'a', [{ ...turn('a', T0), text: 'zzz' } as AppEvent, turn('a', T0 + 1)], moved)).toBe(0);
  });

  test('a right answer on the second try is Hard, and counts two attempts', () => {
    expect(gradeTyped(true, 'none', { retry: true })).toEqual({ rating: 2, hinted: false, check: 'correct', attempts: 2 });
    expect(gradeTyped(true, 'none')).toMatchObject({ rating: 3, attempts: 1 });
  });

  test('it is Again when the line in sight held the answer', () => {
    expect(gradeTyped(true, 'none', { retry: true, copied: true })).toEqual({ rating: 1, hinted: false, check: 'skip', attempts: 2 });
    expect(gradeTyped(false, 'none', { retry: true, copied: true })).toMatchObject({ rating: 1, check: 'wrong', attempts: 2 });
  });

  test('a first try copied from the line in sight is no recall: logged as copied, with help', () => {
    expect(gradeTyped(true, 'none', { copied: true })).toEqual({ rating: 2, hinted: true, check: COPIED, attempts: 1 });
    expect(gradeTyped(false, 'none', { copied: true })).toMatchObject({ rating: 1, check: 'wrong', attempts: 1 });
  });

  test('a line holds an answer whatever the accents, capitals and marks', () => {
    expect(holdsAnswer('¿Mande? El número es: dos, cuatro, seis.', 'dos cuatro seis')).toBe(true);
    expect(holdsAnswer('Se dice: «Buenas tardes».', 'buenas tardes')).toBe(true);
    expect(holdsAnswer('¿Mande? Yo me llamo Guadalupe.', 'Me llamo Sam')).toBe(false);
    expect(holdsAnswer('Sí.', '')).toBe(false);
  });
});

describe('a finished scene is a first study', () => {
  const unit = JSON.parse(readFileSync('content/units/L0-U01.json', 'utf8')) as Unit;
  const scene = unit.play?.scenes.find((s) => s.beats.some((b) => b.kind === 'grammar'));
  if (!scene) throw new Error('L0-U01 has no scene with a grammar note');
  const note = scene.beats.flatMap((b) => (b.kind === 'grammar' ? [b.grammar] : []))[0] as string;
  const talks = unit.activities.filter((a) => a.session === scene.session && a.kind === 'task' && a.dialogue).map((a) => a.dialogue as string);
  const played = at({ type: 'step', unit: unit.id, n: scene.session, activity: scene.id, kind: 'scene', strand: 'output', ms: 1, completed: true, context: 'replay' }, T0) as Step;

  test('its grammar note and the conversation of its session come back the next day', () => {
    expect(reencountersDue([unit], [played], '2026-12-01')).toEqual([]);
    const due = reencountersDue([unit], [played], '2026-12-02');
    expect(due).toContainEqual({ kind: 'grammar', ref: note, unit: unit.id, stage: 1 });
    for (const d of talks) expect(due).toContainEqual({ kind: 'dialogue', ref: d, unit: unit.id, stage: 1 });
    expect(due.every((d) => d.kind !== 'episode')).toBe(true);
  });

  test('once done, the same window does not ask again', () => {
    const again = at({ type: 'step', unit: unit.id, activity: note, kind: 'grammar', strand: 'language', ms: 1, completed: true, context: 'reencounter' }, T0 + DAY) as Step;
    expect(reencountersDue([unit], [played, again], '2026-12-02').some((d) => d.ref === note)).toBe(false);
  });

  test('an unfinished scene is no study', () => {
    expect(reencountersDue([unit], [{ ...played, completed: false }], '2026-12-02')).toEqual([]);
  });
});
