import { describe, expect, test } from 'vitest';
import { SimpleLexicon } from '../../src/checker/lexicon';
import type { ChoiceItem, ClozeItem } from '../../src/content/types';
import { typedAttempt, promptText } from '../../src/exercises/ladder';
import { notesText } from '../../src/exercises/notes';
import { defaultSkill, reviewInput, reviewItem, skillOf } from '../../src/exercises/review';
import { t } from '../../src/copy';
import type { Trial } from '../../src/planner/types';

const lex = new SimpleLexicon([
  { id: 'lx.senora', forms: ['señora'] }, { id: 'lx.el', forms: ['el', 'la'] },
  { id: 'lx.papa', forms: ['papa'] }, { id: 'lx.papá', forms: ['papá'], accent_critical: true },
]);

describe('typed feedback ladder (MEM-08, SLA-09, GRM-11)', () => {
  test('a correct first attempt gets the checker rating; an accent slip on a plain form stays Good', () => {
    expect(typedAttempt('la señora', ['la señora'], 1, { context: 'form', lexicon: lex })).toMatchObject({ outcome: 'correct', rating: 3 });
    expect(typedAttempt('la senora', ['la señora'], 1, { context: 'form', lexicon: lex })).toMatchObject({ outcome: 'correct' });
    expect(typedAttempt('senora', ['la señora'], 1, { context: 'form', lexicon: lex })).toMatchObject({ outcome: 'correct', rating: 2 });
  });

  test('wrong first: a prompt that hides the answer, then the retry; a hint caps the rating at Hard', () => {
    const first = typedAttempt('el señora', ['la señora'], 1, { context: 'form', lexicon: lex });
    expect(first.outcome).toBe('prompt');
    expect(first.outcome === 'prompt' && promptText(first.prompt, t)).toBe('Check the article: el or la?');
    expect(typedAttempt('la señora', ['la señora'], 2, { context: 'form', lexicon: lex })).toMatchObject({ outcome: 'correct', rating: 2 });
    expect(typedAttempt('la señora', ['la señora'], 1, { context: 'form', lexicon: lex, hinted: true })).toMatchObject({ rating: 2 });
  });

  test('the item hint is the first prompt unless it was already shown', () => {
    const a = typedAttempt('x', ['tú'], 1, { context: 'form', hint_en: 'A friend.' });
    expect(a.outcome === 'prompt' && a.prompt).toEqual({ key: 'hint', text: 'A friend.' });
    const b = typedAttempt('x', ['tú'], 1, { context: 'form', hint_en: 'A friend.', hinted: true });
    expect(b.outcome === 'prompt' && b.prompt.key).not.toBe('hint');
  });

  test('wrong twice gives the model, Again', () => {
    expect(typedAttempt('hola', ['la señora'], 2, { context: 'form' })).toMatchObject({ outcome: 'model', rating: 1, attempts: 2 });
  });

  test('notes become English lines; the ñ how-to shows once', () => {
    const seen = new Set<string>();
    const lines = notesText([{ kind: 'n_tilde', word: 'año', typed: 'ano' }], () => '', seen);
    expect(lines).toHaveLength(2);
    expect(notesText([{ kind: 'n_tilde', word: 'año', typed: 'ano' }], () => '', seen)).toHaveLength(1);
    expect(notesText([{ kind: 'accent_critical', word: 'papá', typed: 'papa' }], (f) => (f === 'papá' ? 'dad' : 'potato'), seen))
      .toEqual(['The accent changes the word. papá: dad. papa: potato.']);
    expect(notesText([{ kind: 'spelling', word: 'vaca', typed: 'baca', classes: ['b_v'] }], () => '', seen)[0]).toContain('b or v');
  });
});

describe('review events', () => {
  const choice: ChoiceItem = {
    id: 'it.c', type: 'choice', skill: 'listening', explain_en: 'x', audio_es: 'Hola.', options: ['hi', 'bye'], answer: 0, targets: ['lx.hola'],
  };
  const trial: Trial = {
    key: 'k', kind: 'item', family: 'it.c', format: 'recognition', graded: true, cards: ['lx.hola:audio_meaning'], targets: ['lx.hola'],
    item: choice, unit: 'L0-U01', r: 0.8, context: 'lesson',
  };

  test('a review carries item, cards, targets, skill, rate, r and session', () => {
    const e = reviewInput(trial, { rating: 3, attempts: 1, hinted: false, check: 'correct', ms: 1234.4, rate: 0.85, captions: false }, 'sess');
    expect(e).toMatchObject({
      type: 'review', item: 'it.c', unit: 'L0-U01', cards: ['lx.hola:audio_meaning'], targets: ['lx.hola'], format: 'recognition',
      skill: 'listening', rate: 0.85, r: 0.8, ms: 1234, session: 'sess', context: 'lesson',
    });
  });

  test('skills by item type and card direction; review items for cards and intro trials', () => {
    const cloze: ClozeItem = { id: 'it.z', type: 'cloze', explain_en: 'x', text_es: 'a ___', answers: ['b'], targets: [] };
    expect(defaultSkill(cloze)).toBe('writing');
    expect(defaultSkill({ ...choice, skill: 'reading', audio_es: undefined } as unknown as ChoiceItem)).toBe('reading');
    const card: Trial = { key: 'c', kind: 'card', family: 'lx.a', format: 'recall', graded: true, cards: ['lx.a:audio_meaning'], targets: ['lx.a'], card: 'lx.a:audio_meaning', direction: 'audio_meaning' };
    expect(skillOf(card)).toBe('listening');
    expect(reviewItem(card)).toBe('lx.a:audio_meaning');
    expect(reviewItem({ ...card, kind: 'intro_recognition', card: undefined } as unknown as Trial)).toBe('lx.a');
    expect(skillOf({ ...card, kind: 'intro_form', direction: undefined } as unknown as Trial)).toBe('writing');
  });
});
