import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Unit } from '../../src/content/types';
import { firstLetters, gradeTyped } from '../../src/scene/hint';
import type { AskBeat, NoteBeat } from '../../src/scene/types';

const ask = (model_es: string): AskBeat => ({ id: 'a', kind: 'ask', input: 'type', cue_en: '', expect: [], unclear: 'a', model_es, targets: [] });

const typed = readdirSync('content/units').filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit)
  .flatMap((u) => u.play?.scenes ?? [])
  .flatMap((s) => s.beats.filter((b): b is AskBeat | NoteBeat => b.kind === 'note' || (b.kind === 'ask' && !b.options)).map((b) => ({ at: `${s.id}#${b.id}`, b })));

describe('the hint of a typed answer', () => {
  it('shows the first letter and the length of each word', () => {
    expect(firstLetters(ask('Sí, soy yo.'))).toBe('S_, s__ y_.');
    expect(firstLetters(ask('¿Él es español?'))).toBe('¿É_ e_ e______?');
  });

  it("leaves the learner's own name and country open", () => {
    expect(firstLetters(ask('Me llamo Sam. ¿Y usted?'))).toBe('M_ l____ …. ¿Y u____?');
    expect(firstLetters(ask('Soy de Canadá.'))).toBe('S__ d_ ….');
  });

  it('never gives a whole answer away, in any scene', () => {
    expect(typed.length).toBeGreaterThan(0);
    expect(typed.filter(({ b }) => !firstLetters(b).includes('_')).map((x) => x.at)).toEqual([]);
  });
});

describe('what a typed answer counts for', () => {
  it('is Good unaided, Hard after a hint, and Again once the answer was shown', () => {
    expect(gradeTyped(true, 'none')).toEqual({ rating: 3, hinted: false, check: 'correct', attempts: 1 });
    expect(gradeTyped(true, 'letters')).toEqual({ rating: 2, hinted: true, check: 'correct', attempts: 1 });
    expect(gradeTyped(true, 'answer')).toEqual({ rating: 1, hinted: true, check: 'skip', attempts: 1 });
  });

  it('is Again whenever it is wrong', () => {
    for (const help of ['none', 'letters', 'answer'] as const) expect(gradeTyped(false, help)).toMatchObject({ rating: 1, check: 'wrong' });
  });
});
