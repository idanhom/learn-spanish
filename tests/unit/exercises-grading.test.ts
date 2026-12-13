import { beforeAll, describe, expect, test } from 'vitest';
import { voicedStrings } from '../../src/audio/keys';
import { content } from '../../src/content';
import type { BuildItem, DecodeItem, Item, MinimalPairItem, MysteryItem, Unit } from '../../src/content/types';
import {
  bestRound, boundariesCorrect, boundaryTask, buildTiles, checkBuild, countCorrect, linkingGap, mysteryPick, mysteryStart, pairRound,
  spotWordText, targetTiles,
} from '../../src/exercises/grading';
import { lexemeAudio, modelAudio, optionAudio, stimulusAudio } from '../../src/exercises/texts';
import { stamp } from './helpers/logs';

let units: Unit[];
let all: Item[];
beforeAll(async () => {
  units = [...(await content.loadAll()).values()];
  all = units.flatMap((u) => [
    ...u.activities.flatMap((a) => a.items ?? []), ...u.check.items, ...u.check.free_response, ...u.episode.questions,
  ]);
});
const ofType = <T extends Item['type']>(type: T) => all.filter((i): i is Extract<Item, { type: T }> => i.type === type);

describe('renderer audio texts are voiced keys', () => {
  test('every stimulus, model, option and lexeme text a renderer plays has a clip key (or holds {name})', () => {
    const keys = new Set(units.flatMap((u) => voicedStrings(u).map((s) => s.text)));
    const missing: string[] = [];
    const want = (id: string, text: string | undefined) => {
      if (text !== undefined && !text.includes('{') && !keys.has(text.normalize('NFC').trim())) missing.push(`${id}: ${text}`);
    };
    for (const it of all) {
      if (it.type !== 'prequestion') want(it.id, stimulusAudio(it));
      if (it.type !== 'produce' || it.free !== true) want(it.id, modelAudio(it));
      it.type === 'choice' && it.options.forEach((_, i) => want(it.id, optionAudio(it, i)));
      it.type === 'sound_match' && it.options_es.forEach((_, i) => want(it.id, optionAudio(it, i)));
      it.type === 'minimal_pair' && it.trials.forEach((tr) => want(it.id, tr.es));
    }
    for (const u of units) for (const lx of u.lexicon) want(lx.id, lexemeAudio(lx));
    expect(missing).toEqual([]);
  });

  test('error options are never voiced', () => {
    for (const it of ofType('choice')) for (const i of it.error_options ?? []) expect(optionAudio(it, i)).toBeUndefined();
  });
});

describe('build tiles', () => {
  test('every real build item: tiles hold target and distractors, shuffled, and the target order checks correct', () => {
    for (const it of ofType('build')) {
      const tiles = buildTiles(it, 'session-1');
      expect(tiles.map((x) => x.text).sort()).toEqual([...targetTiles(it), ...(it.distractors ?? [])].sort());
      if (tiles.length > 1) expect(tiles.map((x) => x.id)).not.toEqual(tiles.map((_, i) => i));
      expect(checkBuild(it, targetTiles(it)).correct).toBe(true);
    }
  });

  test('a miss reports how many leading tiles are right', () => {
    const it: BuildItem = { id: 'it.b', type: 'build', explain_en: 'x', target_es: '¿Cómo se llama usted?', en: 'x', distractors: ['tú'], targets: [] };
    expect(checkBuild(it, ['¿Cómo', 'se', 'tú', 'usted?'])).toEqual({ correct: false, firstRight: 2 });
    expect(checkBuild(it, ['se'])).toEqual({ correct: false, firstRight: 0 });
    expect(buildTiles(it, 's')).toEqual(buildTiles(it, 's'));
  });
});

describe('decode tasks', () => {
  test('every real decode item can be answered', () => {
    for (const it of ofType('decode')) {
      if (it.task === 'count_words') expect(countCorrect(it, Number(it.answer))).toBe(true);
      if (it.task === 'mark_boundaries') expect(boundariesCorrect(it, boundaryTask(it).boundaries)).toBe(true);
      if (it.task === 'spot_linking') expect(linkingGap(it), it.id).toBeGreaterThanOrEqual(0);
      if (it.task === 'spot_word') expect(spotWordText(it), it.id).not.toBeNull();
    }
  });

  test('boundaries, linking gap and blanked word', () => {
    const mb: DecodeItem = { id: 'it.d', type: 'decode', text_es: '¡Hola! ¡Mucho gusto!', task: 'mark_boundaries', answer: 'Hola mucho gusto' };
    expect(boundaryTask(mb)).toEqual({ letters: [...'Holamuchogusto'], boundaries: [3, 8] });
    expect(boundariesCorrect(mb, [8, 3])).toBe(true);
    expect(boundariesCorrect(mb, [3])).toBe(false);
    const sl: DecodeItem = { id: 'it.l', type: 'decode', text_es: '¡Es el señor!', task: 'spot_linking', answer: 'es el' };
    expect(linkingGap(sl)).toBe(0);
    const sw: DecodeItem = { id: 'it.w', type: 'decode', text_es: 'No, no. Doña Lupe, ¿sí?', task: 'spot_word', answer: 'sí' };
    expect(spotWordText(sw)).toEqual({ before: 'No, no. Doña Lupe, ¿', after: '?' });
    expect(countCorrect({ ...mb, task: 'count_words', answer: 3 }, 3)).toBe(true);
  });
});

describe('mystery (GAM-21)', () => {
  const three: MysteryItem = { id: 'it.m', type: 'mystery', explain_en: 'x', stimulus_es: 'x', cue: 'person', suspects: ['lupe', 'beto', 'learner'], answer: 2, targets: [] };
  test('3 suspects: a wrong first pick hints, a right second pick is Hard, a second miss reveals', () => {
    const s1 = mysteryPick(three, mysteryStart(), 0);
    expect(s1).toMatchObject({ done: false, hint: true });
    expect(mysteryPick(three, s1, 2)).toMatchObject({ done: true, correct: true, rating: 2 });
    expect(mysteryPick(three, s1, 1)).toMatchObject({ done: true, correct: false, rating: 1 });
    expect(mysteryPick(three, mysteryStart(), 2)).toMatchObject({ done: true, correct: true, rating: 3 });
  });
  test('2 suspects: one pick only', () => {
    expect(mysteryPick({ ...three, suspects: ['lupe', 'beto'], answer: 1 }, mysteryStart(), 0)).toMatchObject({ done: true, rating: 1 });
  });
});

describe('minimal-pair round', () => {
  const item: MinimalPairItem = {
    id: 'it.mp', type: 'minimal_pair', explain_en: 'x', contrast: 'r-rr', labels: ['r', 'rr'],
    trials: [{ es: 'pero', label: 0 }, { es: 'perro', label: 1 }, { es: 'caro', label: 0, held_out: true }, { es: 'carro', label: 1 }],
  };
  test('held-out trials stay out of practice rounds; order is seeded', () => {
    const r = pairRound(item, 'a');
    expect(r.map((x) => x.index).sort()).toEqual([0, 1, 3]);
    expect(pairRound(item, 'a')).toEqual(r);
    expect(pairRound(item, 'b', true).length).toBe(4);
  });
  test('the best earlier round counts correct answers per session', () => {
    const rev = (i: number, rating: 1 | 3, session: string) => stamp({
      type: 'review', item: `it.mp#${i}`, unit: 'U', targets: [], cards: [], rating, ms: 1, format: 'recognition', skill: 'listening',
      attempts: 1, hinted: false, check: 'correct', rate: 1, captions: false, context: 'lesson', session,
    }, 1);
    expect(bestRound([], 'it.mp')).toBeNull();
    expect(bestRound([rev(0, 3, 's1'), rev(1, 1, 's1'), rev(0, 3, 's2'), rev(1, 3, 's2')], 'it.mp')).toBe(2);
  });
});
