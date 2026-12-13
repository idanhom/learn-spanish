import { describe, expect, test } from 'vitest';
import { alignDictation } from '../../src/checker/dictation';
import { SimpleLexicon } from '../../src/checker/lexicon';

const target = 'Buenas tardes, señora. Sí, soy yo.';
const classes = (r: ReturnType<typeof alignDictation>) => r.words.map((w) => w.cls);

describe('dictation alignment (LIS-19, SYL-26)', () => {
  test('exact and punctuation-free answers are Good', () => {
    const r = alignDictation(target, 'buenas tardes señora si soy yo');
    expect(classes(r)).toEqual(['ok', 'ok', 'ok', 'accent', 'ok', 'ok']);
    expect(r.rating).toBe(3);
    expect(r.retry).toBe(false);
    expect(r.spelling).toEqual(['accent']);
  });

  test('an accent slip in dictation is never critical (S14)', () => {
    const lex = new SimpleLexicon([{ id: 'lx.si', forms: ['sí'], accent_critical: true }, { id: 'lx.si-cond', forms: ['si'] }]);
    expect(alignDictation('Sí.', 'si', lex).rating).toBe(3);
  });

  test('a target pair typed as one token is a boundary error, Hard', () => {
    const r = alignDictation(target, 'buenastardes señora sí soy yo');
    expect(classes(r)).toEqual(['boundary', 'boundary', 'ok', 'ok', 'ok', 'ok']);
    expect(r.words[0]?.typed).toBe('buenastardes');
    expect(r.rating).toBe(2);
    expect(r.boundaries).toBe(2);
    expect(r.spelling).toEqual([]);
  });

  test('one target token typed as two is a boundary error', () => {
    const r = alignDictation('Buenas tardes, señora.', 'buenas tar des señora');
    expect(classes(r)).toEqual(['ok', 'boundary', 'ok']);
    expect(r.words[1]?.typed).toBe('tar des');
    expect(r.rating).toBe(2);
  });

  test('spelling-class slips are Hard and keep their class apart from boundaries', () => {
    const r = alignDictation('La llave y la vaca.', 'la yave y la baca');
    expect(classes(r)).toEqual(['ok', 'spelling', 'ok', 'ok', 'spelling']);
    expect(r.spelling.sort()).toEqual(['b_v', 'll_y']);
    expect(r.rating).toBe(2);
  });

  test('missing, wrong and extra words ask for a retry and rate Again', () => {
    const missing = alignDictation(target, 'buenas tardes sí soy yo');
    expect(classes(missing)).toEqual(['ok', 'ok', 'missing', 'ok', 'ok', 'ok']);
    expect(missing.retry).toBe(true);
    expect(missing.rating).toBe(1);
    const wrong = alignDictation('Me llamo Sam.', 'me llama sam');
    expect(classes(wrong)).toEqual(['ok', 'wrong', 'ok']);
    const extra = alignDictation('Sí, soy yo.', 'sí sí soy yo');
    expect(extra.extra).toEqual(['sí']);
    expect(extra.rating).toBe(1);
  });

  test('an empty answer marks every word missing', () => {
    const r = alignDictation('Hola.', '');
    expect(classes(r)).toEqual(['missing']);
    expect(r.rating).toBe(1);
  });
});
