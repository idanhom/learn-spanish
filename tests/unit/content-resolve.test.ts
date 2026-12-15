import { beforeAll, describe, expect, test } from 'vitest';
import { content } from '../../src/content';
import { checkCourse, ContentLoader } from '../../src/content/loader';
import { Names, type LexiconIndex } from '../../src/content/lexicon';
import { glossesFor, resolveTokens } from '../../src/content/resolve';
import { chunkSegments, fold, normPhrase, tokenSpans, tokens } from '../../src/content/text';
import type { Unit } from '../../src/content/types';
import fixtureCourseRaw from '../fixtures/content/course.json';

describe('text helpers mirror spanish.py', () => {
  test('tokens drop placeholders and punctuation, keep accents and ñ', () => {
    expect(tokens('¡Hola, {name}! ¿Cómo está la señora?')).toEqual(['hola', 'cómo', 'está', 'la', 'señora']);
    expect(normPhrase('Buenas  tardes.')).toBe('buenas tardes');
  });
  test('fold removes acute accents and diaeresis, never ñ', () => {
    expect(fold('Él PINGÜINO año')).toBe('el pinguino año');
  });
  test('chunk segments split at a slot', () => {
    expect(chunkSegments('¿Cómo se dice... en español?')).toEqual([['cómo', 'se', 'dice'], ['en', 'español']]);
    expect(chunkSegments('Vivo en...')).toEqual([['vivo', 'en']]);
    expect(chunkSegments('Mucho gusto.')).toEqual([['mucho', 'gusto']]);
  });
  test('token spans mark question and exclamation spans', () => {
    expect(tokenSpans('Sí. ¿Cómo se llama?').map((s) => s.inQuestion)).toEqual([false, true, true, true]);
  });
});

describe('lexicon index and resolver on the fixture', () => {
  let index: LexiconIndex;
  let unit: Unit;
  beforeAll(async () => {
    const f = new ContentLoader(checkCourse(fixtureCourseRaw), import.meta.glob('/tests/fixtures/content/units/*.json', { import: 'default' }));
    index = await f.lexicon();
    const r = await f.load('L0-U01');
    if (r.status !== 'ok') throw new Error('fixture did not load');
    unit = r.unit;
  });

  test('chunks win over single forms, names resolve, unknown tokens are reported', () => {
    const res = resolveTokens('¿Cómo se llama usted? Me llamo Lupe, de Puebla.', index, 'L0-U01', {});
    const kinds = res.map((r) => `${r.token}:${r.res.kind}`);
    expect(kinds).toContain('cómo:chunk');
    expect(kinds).toContain('usted:known');
    expect(kinds).toContain('lupe:name');
    expect(kinds).toContain('puebla:name');
    expect(kinds).toContain('de:unknown');
  });

  test('a question chunk matches as a run only inside ¿...?', () => {
    const inQ = resolveTokens('¿Cómo se llama?', index, 'L0-U01', {});
    expect(inQ[0]?.res.kind).toBe('chunk');
    const outQ = resolveTokens('Cómo se llama.', index, 'L0-U01', {});
    expect(outQ[0]?.res.kind).not.toBe('chunk');
    const pattern = resolveTokens('cómo se llama', index, 'L0-U01', {}, { strictQuestions: false });
    expect(pattern[0]?.res.kind).toBe('chunk');
  });

  test('local glosses cover untaught tokens; forms carry tense and person tags', () => {
    expect(resolveTokens('de', index, 'L0-U01', { de: 'of, from' })[0]?.res).toEqual({ kind: 'glossed', gloss: 'of, from' });
    expect(index.formTags('llamas')).toEqual({ t: 'pres', p: '2s' });
    expect(index.ownerUpTo('soy', 'L0-U01')).toBe('lx.ser');
  });

  test('checker questions: forms, owners, accent collisions', () => {
    expect(index.isForm('señora')).toBe(true);
    expect(index.isForm('perro')).toBe(false);
    expect(index.foldedForms('si').sort()).toEqual(['sí']);
    expect(index.isAccentCritical('tú')).toBe(true);
    expect(index.lexeme('lx.senor')?.article).toBe('el');
    expect(index.unitOf('lx.hola')).toBe('L0-U01');
  });

  test('every episode line of the fixture resolves', () => {
    const g = glossesFor(unit, { episode: true });
    for (const sc of unit.episode.scenes) {
      for (const ln of sc.lines) {
        const bad = resolveTokens(ln.es, index, unit.id, g).filter((r) => r.res.kind === 'unknown' || r.res.kind === 'later');
        expect(bad, ln.es).toEqual([]);
      }
    }
  });
});

describe('lexicon index on the real course (mirrors the validator, APP-07)', () => {
  let index: LexiconIndex;
  let units: Map<string, Unit>;
  beforeAll(async () => {
    index = await content.lexicon();
    units = await content.loadAll();
  });

  test('indexes every lexeme of the 13 units', () => {
    const total = [...units.values()].reduce((n, u) => n + u.lexicon.length, 0);
    expect(total).toBeGreaterThanOrEqual(370);
    expect(index.size).toBe(total);
  });

  test('every episode and partner line resolves to taught items, names or local glosses', () => {
    for (const u of units.values()) {
      const lines = [
        ...u.episode.scenes.flatMap((s) => s.lines.map((l) => ({ es: l.es, g: glossesFor(u, { episode: true }) }))),
        ...(u.episode.branch?.options ?? []).flatMap((o) => o.lines.map((l) => ({ es: l.es, g: glossesFor(u, { episode: true }) }))),
        ...u.dialogues.flatMap((d) => d.nodes.filter((n) => n.es).map((n) => ({ es: n.es as string, g: glossesFor(u, { dialogue: d.id }) }))),
      ];
      expect(lines.length, u.id).toBeGreaterThan(10);
      for (const { es, g } of lines) {
        const bad = resolveTokens(es, index, u.id, g).filter((r) => r.res.kind === 'unknown' || r.res.kind === 'later');
        expect(bad, `${u.id}: ${es}`).toEqual([]);
      }
    }
  });

  test('lowercase cast labels are not names: "el señor" and "la señora" resolve as words (feedback 106)', () => {
    const res = resolveTokens('¿Quién es el señor? Buenas tardes, la señora.', index, 'L0-U01', glossesFor(units.get('L0-U01') as Unit, { episode: true }));
    const kinds = Object.fromEntries(res.map((r) => [r.token, r.res.kind]));
    expect(kinds['señor']).toBe('known');
    expect(kinds['señora']).toBe('known');
    expect(index.names.seqs.map((s) => s.join(' '))).not.toContain('el señor');
    expect(index.names.seqs.map((s) => s.join(' '))).not.toContain('la señora');
    // Capitalised names still register: a cast name, its first name, a setting's capitalised part.
    expect(index.names.has('lupe')).toBe(true);
    expect(index.names.seqs.map((s) => s.join(' '))).toContain('fonda lupita');
    const names = new Names();
    names.add('el señor', true);
    names.add('sam');
    expect([...names.singles, ...names.seqs.flat()]).toEqual([]);
  });

  test('a form from a later unit resolves as later, not as known', () => {
    const late = units.get('L1-U05')?.lexicon.find((l) => l.kind === 'word' && !index.ownerUpTo(l.es, 'L0-U01'));
    expect(late).toBeDefined();
    const tok = tokens((late as { es: string }).es)[0] as string;
    if (index.owner(tok) === late?.id) {
      expect(resolveTokens(tok, index, 'L0-U01', {})[0]?.res.kind).toBe('later');
    }
  });
});
