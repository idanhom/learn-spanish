/**
 * S68 to S70: a line of known words is heard before it is read, a repair phrase the course taught works at any typed
 * turn, and a scene ends with a few of the learner's own lines to say aloud.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { ResolvedToken } from '../../src/content/resolve';
import type { Unit } from '../../src/content/types';
import { triesAt } from '../../src/scene/cards';
import { heardFirst } from '../../src/scene/ear';
import { stateFromLog, turnEvent } from '../../src/scene/log';
import { REPAIR, asksForRepair, repairOf } from '../../src/scene/repair';
import { linesToSay } from '../../src/scene/say';
import type { PlayScene } from '../../src/scene/types';
import type { AppEvent, EventInput } from '../../src/store/events';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const lexeme = new Map(units.flatMap((u) => u.lexicon.map((l) => [l.id, l.es] as const)));
const textOf = (id: string) => lexeme.get(id);

let seq = 0;
const T0 = Date.UTC(2026, 11, 1, 15);
const at = (e: EventInput): AppEvent => ({ id: `e${++seq}`, dev: 'd', seq, ts: T0 + seq, day: '2026-12-01', ...e }) as AppEvent;

describe('hear first', () => {
  const tok = (res: ResolvedToken['res']): ResolvedToken => ({ token: 'x', res });
  const known = [tok({ kind: 'known', id: 'lx.hola' }), tok({ kind: 'name' }), tok({ kind: 'chunk', id: 'ch.buenas-tardes' })];
  const met = (id: string) => id !== 'lx.nueva';

  test('a line of words met on an earlier day is heard before it is read', () => {
    expect(heardFirst({}, known, met)).toBe(true);
  });

  test('one word of today, a glossed word or an unknown one keeps the text in sight', () => {
    expect(heardFirst({}, [...known, tok({ kind: 'known', id: 'lx.nueva' })], met)).toBe(false);
    expect(heardFirst({}, [...known, tok({ kind: 'glossed', gloss: 'x' })], met)).toBe(false);
    expect(heardFirst({}, [...known, tok({ kind: 'later', id: 'lx.z' })], met)).toBe(false);
    expect(heardFirst({}, [...known, tok({ kind: 'unknown' })], met)).toBe(false);
  });

  test('never a line with a Grammar row, a detail to catch by ear, or only a name', () => {
    expect(heardFirst({ pattern: { id: 'p', mark: 'x' } }, known, met)).toBe(false);
    expect(heardFirst({ by_ear: true }, known, met)).toBe(false);
    expect(heardFirst({}, [tok({ kind: 'name' })], met)).toBe(false);
    expect(heardFirst({}, [], met)).toBe(false);
  });
});

describe('repair phrases', () => {
  test('every repair phrase is in the course', () => {
    expect(REPAIR.filter((r) => !lexeme.has(r.id)).map((r) => r.id)).toEqual([]);
  });

  test('asking for slower, with or without por favor, and whatever the marks', () => {
    expect(repairOf('Más despacio, por favor.', textOf)).toEqual({ used: ['ch.mas-despacio'], slower: true });
    expect(repairOf('mas despacio', textOf)).toEqual({ used: ['ch.mas-despacio'], slower: true });
    expect(repairOf('¿Puedes hablar más despacio?', textOf)).toMatchObject({ slower: true });
    expect(repairOf('despacio por favor', textOf)).toMatchObject({ slower: true });
  });

  test('asking again is said again at the same speed', () => {
    expect(repairOf('¿Puede repetir, por favor?', textOf)).toEqual({ used: ['ch.puede-repetir'], slower: false });
    expect(repairOf('¿Cómo?', textOf)).toEqual({ used: ['ch.como'], slower: false });
    expect(repairOf('No entiendo', textOf)).toEqual({ used: ['ch.no-entiendo'], slower: false });
  });

  test('two phrases in a row are one repair', () => {
    expect(repairOf('¿Perdón? No entiendo. Más despacio, por favor.', textOf)).toEqual({ used: ['ch.perdon', 'ch.no-entiendo', 'ch.mas-despacio'], slower: true });
  });

  test('anything else is an answer', () => {
    expect(repairOf('No entiendo el número', textOf)).toBeNull();
    expect(repairOf('Sí, más despacio', textOf)).toBeNull();
    expect(repairOf('', textOf)).toBeNull();
  });

  test('a beat that hopes for the phrase keeps its reply; one that only accepts no does not take No entiendo for it', () => {
    expect(asksForRepair(['no'], textOf)).toBe(false);
    expect(asksForRepair(['sí', 'aquí'], textOf)).toBe(false);
    expect(asksForRepair(['no', 'no entiendo'], textOf)).toBe(true);
    expect(asksForRepair(['más despacio por favor'], textOf)).toBe(true);
    expect(asksForRepair([], textOf)).toBe(false);
  });
});

const scene: PlayScene = {
  id: 'scn.T.1', session: 1, title_en: 'T', goal_en: 'Go.', start: 'a',
  beats: [
    { id: 'a', kind: 'ask', input: 'type', cue_en: '', model_es: 'Buenas tardes, señora.', targets: ['lx.x'], unclear: 'a2', expect: [{ patterns: ['buenas tardes'], next: 'b' }] },
    { id: 'a2', kind: 'line', speaker: 'lupe', es: '¿Mande?', en: 'Sorry?', next: 'a' },
    { id: 'b', kind: 'ask', input: 'type', cue_en: '', model_es: 'Me llamo Sam.', targets: ['lx.x'], unclear: 'b', expect: [{ patterns: ['me llamo {name}'], next: 'c' }] },
    { id: 'c', kind: 'ask', input: 'type', cue_en: '', model_es: 'Sí.', targets: ['lx.x'], unclear: 'c', expect: [{ patterns: ['sí'], next: 'd' }] },
    { id: 'd', kind: 'ask', input: 'type', cue_en: '', model_es: 'No, no soy yo.', targets: ['lx.x'], unclear: 'd', expect: [{ patterns: ['no'], next: 'e' }] },
    { id: 'e', kind: 'ask', input: 'pick', options: ['Gracias, señora.'], cue_en: '', model_es: 'Gracias, señora.', targets: [], unclear: 'e', expect: [{ patterns: ['gracias'], next: 'end' }] },
    { id: 'end', kind: 'end' },
  ],
};
const wrote = (beat: string, answer: string, o: Partial<{ attempts: 1 | 2; hinted: boolean; check: string }> = {}) => at({
  type: 'review', item: `scn.T.1#${beat}`, unit: 'T', targets: ['lx.x'], cards: [], rating: 3, ms: 1, format: 'recall', skill: 'writing', attempts: 1, hinted: false,
  check: 'correct', answer, rate: 1, captions: true, context: 'lesson', ...o,
} as EventInput);

describe('your lines at the end of a scene', () => {
  test('the lines written as the model has them, the longest first, in the order said', () => {
    const evs = [wrote('a', 'buenas tardes señora'), wrote('c', 'Sí'), wrote('d', 'No, no soy yo.')];
    expect(linesToSay(scene, evs)).toEqual([{ beat: 'a', es: 'Buenas tardes, señora.' }, { beat: 'd', es: 'No, no soy yo.' }]);
  });

  test('not a line with the own name, a hinted one, a second try, a short form or a picked line', () => {
    expect(linesToSay(scene, [wrote('b', 'Me llamo Sam')])).toEqual([]);
    expect(linesToSay(scene, [wrote('a', 'Buenas tardes, señora.', { hinted: true })])).toEqual([]);
    expect(linesToSay(scene, [wrote('a', 'Buenas tardes, señora.', { attempts: 2 })])).toEqual([]);
    expect(linesToSay(scene, [wrote('a', 'Buenas tardes')])).toEqual([]);
    expect(linesToSay(scene, [wrote('e', 'Gracias, señora.')])).toEqual([]);
  });

  test('only this run of the scene', () => {
    const done = at({ type: 'step', unit: 'T', n: 1, activity: 'scn.T.1', kind: 'scene', strand: 'output', ms: 1, completed: true, context: 'replay' });
    expect(linesToSay(scene, [wrote('a', 'Buenas tardes, señora.'), done])).toEqual([]);
  });
});

describe('a repair in the log', () => {
  test('it is no try at the beat, and a reload stays at the question', () => {
    const repair = at(turnEvent(scene, 'a', { type: 'said', text: 'Más despacio, por favor' }, false, 'repair'));
    expect(triesAt('scn.T.1', 'a', [repair])).toBe(0);
    expect(stateFromLog(scene, [repair], {}, { facts: {}, flags: [] }).at).toBe('a');
  });
});
