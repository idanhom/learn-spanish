import { expect, test } from 'vitest';
import type { Choice } from '../../src/planner';
import { todayLayout } from '../../src/screens/todayLayout';

const c = (kind: Choice['kind'], o: Partial<Choice> = {}): Choice => ({ kind, size: 'standard', ...o }) as Choice;

test('one main button: the first choice, the rest behind one link (S57)', () => {
  const l = todayLayout([c('continue', { scene: true }), c('minimum'), c('skip')], false);
  expect(l.main?.kind).toBe('continue');
  expect(l.others.map((x) => x.kind)).toEqual(['minimum', 'skip']);
  expect(l.classic?.kind).toBe('continue');
});

test('with a session left part-way, Resume is the main button and every choice goes behind the link', () => {
  const l = todayLayout([c('continue'), c('reviews')], true);
  expect(l.main).toBeNull();
  expect(l.others.map((x) => x.kind)).toEqual(['continue', 'reviews']);
  expect(l.classic).toBeNull();
});

test('the classic lesson stays reachable beside a paused session', () => {
  expect(todayLayout([c('continue', { scene: true })], true).classic?.scene).toBe(true);
});

test('a half-done "Find where to start" is the main button, as a half-done session is', () => {
  const l = todayLayout([c('continue', { scene: true }), c('minimum'), c('skip')], false, true);
  expect(l.main?.kind).toBe('skip');
  expect(l.others.map((x) => x.kind)).toEqual(['continue', 'minimum']);
  expect(todayLayout([c('continue'), c('skip')], true, true).main).toBeNull();
});

test('nothing planned leaves nothing to tap', () => {
  expect(todayLayout([], false)).toEqual({ main: null, others: [], classic: null });
});
