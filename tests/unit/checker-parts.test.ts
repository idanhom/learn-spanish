import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { damerauLevenshtein, differingPositions, tokenDistance } from '../../src/checker/distance';
import { SimpleLexicon, type SimpleEntry } from '../../src/checker/lexicon';
import { checkMeaning, meaningAlternatives, normalizeEnglish } from '../../src/checker/meaning';
import { answerTokens, missingInvertedMark, normalize } from '../../src/checker/normalize';
import { promptFor } from '../../src/checker/prompts';
import { spellingClasses, spellingKey } from '../../src/checker/spelling';
import { checkTyped } from '../../src/checker/typed';
import { fold } from '../../src/checker/normalize';
import { content } from '../../src/content';
import type { LexiconIndex } from '../../src/content/lexicon';
import copy from '../../src/copy/en.json';

const lexicon = new SimpleLexicon(JSON.parse(readFileSync('tests/golden/lexicon.json', 'utf8')) as SimpleEntry[]);

describe('normalisation and keys', () => {
  test('ARC-25 normalisation', () => {
    expect(normalize('  ¿Cómo  estás?  ')).toBe('cómo estás');
    expect(answerTokens('Sólo «ésta», por favor.')).toEqual(['solo', 'esta', 'por', 'favor']);
    expect(missingInvertedMark('hola!')).toBe(true);
    expect(missingInvertedMark('¿hola?')).toBe(false);
  });
  test('spelling key rewrites in order, ñ kept apart by fold', () => {
    expect(spellingKey('cerveza')).toBe('serbesa');
    expect(spellingKey('queso')).toBe('keso');
    expect(spellingKey('chico')).toBe('chiko');
    expect(spellingKey('hermano')).toBe('ermano');
    expect(spellingKey('gente')).toBe('jente');
    expect(spellingKey('calle')).toBe('caye'.replace('c', 'k'));
    expect(spellingKey('señora')).toBe('senora');
    expect(fold('señora')).toBe('señora');
    expect(spellingClasses('kamion', 'camión', fold)).toEqual(['c_qu_k', 'accent']);
  });
  test('distances', () => {
    expect(damerauLevenshtein('restuarante', 'restaurante')).toBe(1);
    expect(damerauLevenshtein('casa', 'cama')).toBe(1);
    expect(damerauLevenshtein('', 'abc')).toBe(3);
    expect(differingPositions('lirbo', 'libro')).toEqual([2, 3]);
    expect(tokenDistance(['me', 'llamo'], ['me', 'llamo', 'sam'])).toBe(1);
  });
});

describe('typed checker without the lexicon index (typo tolerance off)', () => {
  test('a typo is wrong until the index is loaded; accents and spelling still work', () => {
    expect(checkTyped('lirbo', ['libro'], { context: 'form' }).result).toBe('wrong');
    expect(checkTyped('camion', ['camión'], { context: 'form' }).result).toBe('accent');
    expect(checkTyped('tu', ['tú'], { context: 'form' }).result).toBe('accent');
    expect(checkTyped('baca', ['vaca'], { context: 'form' }).result).toBe('spelling');
  });
  test('the item targets are never reported as the confused item', () => {
    expect(checkTyped('cama', ['casa'], { context: 'form', lexicon, targets: ['lx.cama'] }).confusedWith).toBeUndefined();
  });
  test('notes name the letter, the word and the classes', () => {
    const out = checkTyped('esta', ['está'], { context: 'meaning', lexicon });
    expect(out.notes).toEqual([{ kind: 'accent', word: 'está', typed: 'esta', letters: ['á'] }]);
    const typo = checkTyped('lirbo', ['libro'], { context: 'form', lexicon });
    expect(typo.notes).toEqual([{ kind: 'typo', word: 'libro', typed: 'lirbo', positions: [2, 3] }]);
  });
});

describe('prompts before the model (SLA-09, GRM-11)', () => {
  const p = (answer: string, accepted: string[], hint?: string) => promptFor(answer, accepted, { lexicon, hint_en: hint }).key;
  test('the item hint comes first', () => {
    expect(promptFor('x', ['hola'], { hint_en: 'A greeting.' })).toEqual({ key: 'hint', text: 'A greeting.' });
  });
  test('feature prompts against the closest accepted answer', () => {
    expect(p('hablo', ['hablé'])).toBe('verb_tense');
    expect(p('me llama Sam', ['Me llamo Sam'])).toBe('verb_person');
    expect(p('hablas español', ['Habla español'])).toBe('register');
    expect(p('la cuarto', ['el cuarto'])).toBe('article');
    expect(p('los libro', ['los libros'])).toBe('number');
    expect(p('tu nombre', ['su nombre'])).toBe('register');
    expect(p('me llamo', ['Me llamo Sam'])).toBe('missing');
    expect(p('me llamo Sam Smith', ['Me llamo Sam'])).toBe('extra');
    expect(p('my name is Sam', ['Me llamo Sam'])).toBe('english');
    expect(p('gato', ['perro'])).toBe('generic');
    expect(promptFor('gato', ['perro']).replay).toBe(true);
  });
  test('every prompt key has its copy in en.json', () => {
    for (const k of ['verb_person', 'verb_tense', 'article', 'number', 'register', 'missing', 'extra', 'english', 'generic']) {
      expect(copy.checker.prompts[k as keyof typeof copy.checker.prompts], k).toBeTruthy();
    }
  });
});

describe('English meaning recall', () => {
  test('alternatives split on , ; / and or, notes dropped, whole gloss kept', () => {
    expect(meaningAlternatives('to call oneself, to be named (reflexive)')).toEqual(['call oneself', 'be named', 'call oneself to be named']);
    expect(meaningAlternatives('room; bedroom')).toEqual(['room', 'bedroom', 'room bedroom']);
    expect(meaningAlternatives('yes or indeed')).toEqual(['yes', 'indeed', 'yes or indeed']);
    expect(normalizeEnglish('The House!')).toBe('house');
  });
  test.each([
    ['house', 'house, home', true],
    ['a house', 'house, home', true],
    ['home', 'the house; home', true],
    ['to be named', 'to call oneself, to be named', true],
    ['be named', 'to call oneself, to be named', true],
    ['hous', 'house', true],
    ['hosue', 'house', true],
    ['rom', 'room', false],
    ['bedroom', 'room', false],
    ['', 'room', false],
    ['madam', 'Mrs., madam (polite address)', true],
    ['polite address', 'Mrs., madam (polite address)', false],
  ])('%s for "%s" is %s', (answer, gloss, ok) => {
    const out = checkMeaning(answer, gloss);
    expect(out.correct).toBe(ok);
    expect(out.rating).toBe(ok ? 3 : 1);
  });
});

describe('the content lexicon index serves the checker', () => {
  let index: LexiconIndex;
  beforeAll(async () => {
    index = await content.lexicon();
  });
  test('accent-critical items of the real course grade Hard in form recall only', () => {
    expect(checkTyped('si', ['sí'], { context: 'form', lexicon: index }).result).toBe('accent_critical');
    expect(checkTyped('si', ['sí'], { context: 'meaning', lexicon: index }).result).toBe('accent');
    expect(checkTyped('senora', ['la señora'], { context: 'form', lexicon: index }).rating).toBe(2);
  });
  test('an accent slip is Hard only where it writes another word the course teaches (S83)', () => {
    for (const [typed, word] of [['el', 'él'], ['tu', 'tú'], ['que', 'qué'], ['te', 'té'], ['mi', 'mí'], ['esta', 'está']]) {
      expect(checkTyped(typed!, [word!], { context: 'form', lexicon: index }).result, word).toBe('accent_critical');
    }
    for (const [typed, word] of [['donde', 'dónde'], ['cuando', 'cuándo'], ['cual', 'cuál'], ['cuanto', 'cuánto'], ['quien', 'quién'],
      ['ingles', 'inglés'], ['mama', 'mamá'], ['papa', 'papá'], ['mas', 'más'], ['estan', 'están'], ['se', 'sé']]) {
      const check = checkTyped(typed!, [word!], { context: 'form', lexicon: index });
      expect(check.result, word).toBe('accent');
      expect(check.rating, word).toBe(3);
    }
  });
});
