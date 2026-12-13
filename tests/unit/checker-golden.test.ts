/**
 * Golden cases for the typed-Spanish checker (ARC-30): at least 200, split by theme in tests/golden/checker-*.json,
 * each `{ answer, accepted, context, result, rating }` with optional `spelling` (classes, any order), `notes`
 * (note kinds that must appear) and `confusedWith`. The lexicon is the fixed list in tests/golden/lexicon.json.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { SimpleLexicon, type SimpleEntry } from '../../src/checker/lexicon';
import { checkTyped, type CheckContext } from '../../src/checker/typed';

interface Golden {
  answer: string;
  accepted: string[];
  context: CheckContext;
  result: string;
  rating: number;
  spelling?: string[];
  notes?: string[];
  confusedWith?: string;
}

const DIR = 'tests/golden';
const lexicon = new SimpleLexicon(JSON.parse(readFileSync(`${DIR}/lexicon.json`, 'utf8')) as SimpleEntry[]);
const files = readdirSync(DIR).filter((f) => /^checker-.*\.json$/.test(f)).sort();
const cases = files.flatMap((f) => (JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as Golden[]).map((c) => ({ ...c, file: f })));

describe('checker golden cases', () => {
  test('there are at least 200 cases', () => {
    expect(cases.length).toBeGreaterThanOrEqual(200);
  });

  test('every ARC-25 punctuation mark and the listed pairs are covered', () => {
    const answers = cases.map((c) => c.answer).join(' ');
    for (const mark of ['¿', '¡', '?', '!', '.', ',', ';', ':', '…', '«', '»', '"']) expect(answers, mark).toContain(mark);
    const pairs = ['tú/tu', 'él/el', 'sí/si', 'más/mas', 'sé/se', 'dé/de', 'té/te', 'mí/mi', 'qué/que', 'cómo/como',
      'dónde/donde', 'cuándo/cuando', 'está/esta', 'habló/hablo', 'papá/papa'];
    for (const p of pairs) {
      const [a, b] = p.split('/') as [string, string];
      for (const ctx of ['form', 'meaning']) {
        expect(cases.some((c) => c.answer === b && c.accepted[0] === a && c.context === ctx), `${p} ${ctx}`).toBe(true);
      }
    }
    for (const g of ['ano', 'cana', 'pena', 'una', 'mono', 'sueno']) expect(cases.some((c) => c.answer === g), g).toBe(true);
  });

  test.each(cases.map((c) => [`${c.file}: "${c.answer}" for ${JSON.stringify(c.accepted)} (${c.context})`, c] as const))('%s', (_n, c) => {
    const out = checkTyped(c.answer, c.accepted, { context: c.context, lexicon });
    expect({ result: out.result, rating: out.rating }).toEqual({ result: c.result, rating: c.rating });
    if (c.spelling) expect([...out.spelling].sort()).toEqual([...c.spelling].sort());
    if (c.notes) for (const k of c.notes) expect(out.notes.map((n) => n.kind)).toContain(k);
    if (c.notes && c.notes.length === 0) expect(out.notes.filter((n) => n.kind !== 'inverted_mark')).toEqual([]);
    if (c.confusedWith) expect(out.confusedWith).toBe(c.confusedWith);
    if (c.result === 'wrong') expect(out.matched).toBeNull();
    else expect(c.accepted).toContain(out.matched);
  });
});
