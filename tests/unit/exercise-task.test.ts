import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Item, Unit } from '../../src/content/types';
import { lookup } from '../../src/copy';
import { taskOf, TASK_KINDS } from '../../src/exercises/task';
import { introTrial } from '../../src/planner/intro';
import type { Trial, TrialKind } from '../../src/planner/types';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const items = units.flatMap((u) => [...u.activities.flatMap((a) => a.items ?? []), ...u.episode.questions, ...u.check.items]);
const itemTrial = (item: Item): Trial => ({ key: item.id, kind: 'item', family: item.id, format: 'recognition', graded: true, cards: [], targets: [], item });
const word = units[0]?.lexicon[0];
if (!word) throw new Error('no content');
const card = (o: Partial<Trial>): Trial => ({ key: 'c', kind: 'card', family: word.id, format: 'recall', graded: true, cards: [], targets: [], ...o });

describe('the task line (S53): every exercise says what to do in the same place', () => {
  test('every item of the course has one of the five kinds and a line of copy', () => {
    for (const item of items) {
      const task = taskOf(itemTrial(item));
      expect(task, item.id).not.toBeNull();
      expect(TASK_KINDS).toContain(task?.kind);
      expect(lookup(`exercise.task.kind.${task?.kind}`), item.id).toBeDefined();
      expect(lookup(`exercise.task.how.${task?.how}`), `${item.id} ${task?.how}`).toBeDefined();
    }
  });

  test('the kind matches the hand: an answer to type is Type, one to say is Say, one to tap is Pick', () => {
    const kinds = new Map<string, Set<string>>();
    for (const item of items) {
      const k = taskOf(itemTrial(item))?.kind ?? '';
      kinds.set(item.type, (kinds.get(item.type) ?? new Set()).add(k));
    }
    const only = (type: string) => [...(kinds.get(type) ?? [])];
    for (const type of ['cloze', 'produce', 'dictation']) expect(only(type), type).toEqual(['type']);
    for (const type of ['choice', 'structured_input', 'mystery', 'prequestion', 'minimal_pair', 'sound_match', 'stress_tap', 'build']) expect(only(type), type).toEqual(['pick']);
    expect(only('speak')).toEqual(['say']);
  });

  test('the introduction goes New, Pick, Type, Type', () => {
    const kinds: TrialKind[] = ['present', 'intro_recognition', 'intro_meaning_audio', 'intro_meaning_text', 'intro_form'];
    expect(kinds.map((k) => taskOf(introTrial(word, k, 'L0-U01'))?.kind)).toEqual(['new', 'pick', 'type', 'type', 'type']);
  });

  test('a line says "Listen" only when something plays before the answer', () => {
    expect(taskOf(card({ direction: 'audio_meaning' }))?.how).toBe('hear_type_english');
    expect(taskOf(card({ direction: 'text_meaning' }))?.how).toBe('type_english');
    expect(taskOf(card({ direction: 'text_meaning', format: 'recognition' }))?.how).toBe('pick_meaning');
    for (const item of items) {
      if (item.type !== 'choice') continue;
      expect((taskOf(itemTrial(item))?.how ?? '').startsWith('hear_'), item.id).toBe(item.audio_es !== undefined);
    }
  });

  test('a guess before the lesson says that it does not count (MEM-15)', () => {
    expect(lookup(`exercise.task.how.${taskOf(itemTrial({ type: 'prequestion' } as Item))?.how}`)).toMatch(/does not count/);
  });

  test('a card with nothing to show has no task', () => {
    expect(taskOf(card({}))).toBeNull();
  });
});
