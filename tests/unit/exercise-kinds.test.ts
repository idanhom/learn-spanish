import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { ChoiceItem, Item, StructuredInputItem, Unit } from '../../src/content/types';
import { ITEM_TYPES } from '../../src/content/item-types';
import { kindOf, pickView } from '../../src/exercises/kinds';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const items: Item[] = units.flatMap((u) => [
  ...u.activities.flatMap((a) => a.items ?? []), ...u.episode.questions, ...u.check.items, ...u.check.free_response,
  ...(u.play?.scenes ?? []).flatMap((s) => s.beats.flatMap((b) => (b.kind === 'item' ? [b.item] : []))),
]);

describe('nine kinds of exercise (S58)', () => {
  test('the learner meets nine kinds, and the course uses each of them', () => {
    expect(new Set(ITEM_TYPES.map(kindOf)).size).toBe(9);
    expect(new Set(items.map((i) => kindOf(i.type))).size).toBe(9);
  });

  test('word tiles and the mystery are gone from the course', () => {
    expect(items.filter((i) => ['build', 'mystery'].includes(i.type as string)).map((i) => i.id)).toEqual([]);
  });

  test('an ending item is a choice: the sentence plays, with its text unless it is by ear', () => {
    const it: StructuredInputItem = { id: 'it.s', type: 'structured_input', explain_en: 'x', stimulus_es: 'Vives en Puebla.', cue: 'person', question_en: 'Who?', options: ['You', 'Mariana'], answer: 0, targets: [] };
    expect(pickView(it, false)).toEqual({ heard: 'Vives en Puebla.', hidden: false, question: 'Who?' });
    expect(pickView({ ...it, audio_only: true }, false).hidden).toBe(true);
    expect(pickView(it, true).hidden).toBe(true);
  });

  test('a choice by ear hides its text, and a reading choice always shows it', () => {
    const it: ChoiceItem = { id: 'it.c', type: 'choice', skill: 'reading', explain_en: 'x', prompt_es: 'Hola.', prompt_en: 'Which?', options: ['a', 'b'], answer: 0, targets: [] };
    expect(pickView(it, true)).toEqual({ read: 'Hola.', hidden: false, question: 'Which?' });
    expect(pickView({ id: 'it.h', type: 'choice', skill: 'listening', explain_en: 'x', audio_es: 'Hola.', options: ['a', 'b'], answer: 0, targets: [] }, false)).toMatchObject({ heard: 'Hola.', hidden: true });
  });
});
