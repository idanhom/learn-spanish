/**
 * Option order (principle 1, GAM-21): tap options are shown in a seeded order per session and trial, so the place
 * of the right answer in the content file gives nothing away. The order is a pure function, so the debug hook and
 * the renderer agree, and a resumed trial shows the same order.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { displayIndex, naturalOrder, optionOrder, shownOrder } from '../../src/exercises/order';
import { expectedAnswer, itemOptionOrder } from '../../src/exercises/expected';
import type { Item, Unit } from '../../src/content/types';
import type { Trial } from '../../src/planner/types';

test('optionOrder is a permutation and repeats for the same seed', () => {
  for (const n of [2, 3, 4]) {
    const o = optionOrder(n, 'session-1:it.L0-U01.q1');
    expect([...o].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
    expect(optionOrder(n, 'session-1:it.L0-U01.q1')).toEqual(o);
  }
  expect(optionOrder(1, 'x')).toEqual([0]);
  expect(optionOrder(0, 'x')).toEqual([]);
});

test('a retry of the same item and another session get their own order', () => {
  const orders = new Set<string>();
  for (let s = 0; s < 40; s++) orders.add(optionOrder(3, `session-${s}:it.L0-U01.c1`).join(''));
  expect(orders.size).toBeGreaterThan(3);
  const retries = new Set<string>();
  for (let r = 0; r < 40; r++) retries.add(optionOrder(3, `session-1:it.L0-U01.c1~${r}`).join(''));
  expect(retries.size).toBeGreaterThan(3);
});

test('displayIndex finds where an authored option is shown', () => {
  const o = optionOrder(4, 'seed:key');
  for (let orig = 0; orig < 4; orig++) expect(o[displayIndex(o, orig)]).toBe(orig);
});

test('over the course content the right answer is not mostly in first place', () => {
  const dir = 'content/units';
  let first = 0;
  let total = 0;
  let authoredFirst = 0;
  for (const f of readdirSync(dir)) {
    const unit = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Unit;
    const items: Item[] = [...unit.activities.flatMap((a) => a.items ?? []), ...unit.episode.questions, ...unit.check.items];
    for (const it of items) {
      const n = it.type === 'choice' || it.type === 'structured_input' || it.type === 'prequestion' ? it.options.length
        : it.type === 'mystery' ? it.suspects.length : it.type === 'sound_match' ? it.options_es.length : 0;
      if (!n || !('answer' in it) || typeof it.answer !== 'number') continue;
      total += 1;
      if (it.answer === 0) authoredFirst += 1;
      if (displayIndex(itemOptionOrder(it, `session-a:${it.id}`), it.answer) === 0) first += 1;
    }
  }
  expect(total).toBeGreaterThan(500);
  // The files varied the answer's place since the review (the validator's SLA-06 note asks under 6 in 10 first);
  // on screen it must be near chance whatever the files do (2 to 4 options).
  expect(authoredFirst / total).toBeLessThan(0.6);
  expect(first / total).toBeLessThan(0.55);
  expect(first / total).toBeGreaterThan(0.3);
});

test('the debug hook reports the place on screen, not the place in the file', () => {
  const item = { id: 'it.T.c1', type: 'choice', options: ['a', 'b', 'c'], options_lang: 'en', answer: 0, prompt_en: 'q' } as unknown as Item;
  const trial = { key: 'it.T.c1', kind: 'item', family: 'it.T.c1', format: 'recognition', graded: true, cards: [], targets: [], item } as Trial;
  const seed = 'run-7';
  const order = optionOrder(3, `${seed}:${trial.key}`);
  expect(expectedAnswer(trial, undefined, seed)).toEqual({ kind: 'option', index: displayIndex(order, 0) });
  // Without a seed (pure callers) the authored index is returned.
  expect(expectedAnswer(trial)).toEqual({ kind: 'option', index: 0 });
});

test('option sets with an order of their own keep it: numbers ascend, yes comes before no (S35)', () => {
  // A shuffled price list reads oddly, and the authored order put the right price first in 33 of 42 such sets.
  expect(naturalOrder(['15 pesos', '5 pesos', '50 pesos'])).toEqual([1, 0, 2]);
  expect(naturalOrder(['4', '3', '2'])).toEqual([2, 1, 0]);
  expect(naturalOrder(['4 p.m.', '4 a.m.'])).toBeNull();
  expect(naturalOrder(['No', 'Yes'])).toEqual([1, 0]);
  expect(naturalOrder(['yes', 'no'])).toEqual([0, 1]);
  expect(naturalOrder(['Sí.', 'No.'])).toEqual([0, 1]);
  // An accent pair, words and mixed sets have no order of their own.
  expect(naturalOrder(['Si', 'Sí'])).toBeNull();
  expect(naturalOrder(['dentist', 'doctor', 'student'])).toBeNull();
  expect(naturalOrder(['2 pesos', 'a kilo'])).toBeNull();
  expect(naturalOrder(['7', '7'])).toBeNull();
  // shownOrder: the natural order when there is one, whatever the seed; else the seeded shuffle.
  expect(shownOrder(['12 pesos', '2 pesos', '20 pesos'], 's1:k')).toEqual([1, 0, 2]);
  expect(shownOrder(['12 pesos', '2 pesos', '20 pesos'], 's2:k')).toEqual([1, 0, 2]);
  expect(shownOrder(['a', 'b', 'c'], 's1:k')).toEqual(optionOrder(3, 's1:k'));
});

test('numbered options with the same words around the number ascend too', () => {
  expect(naturalOrder(['aisle 12', 'aisle 1', 'aisle 11'])).toEqual([1, 2, 0]);
  expect(naturalOrder(['At 7', 'At 6'])).toEqual([1, 0]);
  expect(naturalOrder(['aisle 12', 'shelf 1'])).toBeNull();
  expect(naturalOrder(['12 pesos', '2 pesos', '20 pesos'])).toEqual([1, 0, 2]);
  expect(naturalOrder(['100 pesos', '110 pesos'])).toEqual([0, 1]);
  expect(naturalOrder(['room 2 and room 3', 'room 1'])).toBeNull();
});
