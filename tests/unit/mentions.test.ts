import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { mentions, plainText, textLines } from '../../src/ui/mentions';

describe('words a text talks about (S64)', () => {
  test('Spanish and English mentions are told apart, and the rest is plain', () => {
    expect(mentions('English says ~is~, Spanish *es* (is).')).toEqual([
      { text: 'English says ' }, { text: 'is', lang: 'en' }, { text: ', Spanish ' }, { text: 'es', lang: 'es' }, { text: ' (is).' },
    ]);
    expect(mentions('No marks.')).toEqual([{ text: 'No marks.' }]);
    expect(mentions('*la llave*: the key.')[0]).toEqual({ text: 'la llave', lang: 'es' });
  });

  test('a gap is not a mark, and a stray mark never reaches the screen', () => {
    expect(mentions('Your bus leaves at five. A las ___.')).toEqual([{ text: 'Your bus leaves at five. A las ___.' }]);
    for (const broken of ['one * star', '*open', 'a ~ b', '**', '*a~b*']) {
      expect(mentions(broken).map((s) => s.text).join('')).not.toMatch(/[*~]/);
      expect(plainText(broken)).not.toMatch(/[*~]/);
    }
  });

  test('a line that is only a mention is a quoted sentence, but not when it is the whole text', () => {
    expect(textLines('Look at two sentences:\n*Me llamo Guadalupe.*\n*Se llama Beto.*\nThe name follows.').map((l) => l.quote)).toEqual([false, true, true, false]);
    expect(textLines('*es* goes with *usted* (you)\n*soy* goes with *yo* (I)').map((l) => l.quote)).toEqual([false, false]);
    expect(textLines('*Sí, soy yo.*').map((l) => l.quote)).toEqual([false]);
  });

  test('every mark in the course is closed, so nothing is dropped on the screen', () => {
    const files = [...readdirSync('content/units').map((f) => `content/units/${f}`), 'content/patterns.json'];
    const check = (o: unknown, where: string): void => {
      if (typeof o === 'string') expect(o.replace(/\*[^*~\n]+\*|~[^*~\n]+~/g, ''), `${where}: ${o}`).not.toMatch(/[*~]/);
      else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) check(v, `${where}.${k}`);
    };
    for (const f of files) check(JSON.parse(readFileSync(f, 'utf8')), f);
  });
});
