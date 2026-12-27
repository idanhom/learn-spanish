import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Course } from '../../src/content/course-types';
import type { Unit } from '../../src/content/types';
import { courseEnd, lastWritten } from '../../src/planner/end';
import type { UnitProgress } from '../../src/planner/progress';

const course = JSON.parse(readFileSync('content/course.json', 'utf8')) as Course;
const order = course.stages.flatMap((s) => s.units);
const units = readdirSync('content/units').filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit)
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

const done = (us: readonly Unit[]): Map<string, UnitProgress> =>
  new Map(us.map((u) => [u.id, { unit: u, completed: new Map(u.sessions.map((s) => [s.n, '2026-01-01'])), placedOut: false, lastSessionDay: '2026-01-01' }]));

describe('where the written course stops', () => {
  test('a learner with lessons left is not at the end', () => {
    expect(courseEnd(course, units, new Map())).toBeNull();
    expect(courseEnd(course, units, done(units.slice(0, -1)))).toBeNull();
  });

  test('with every lesson of every written unit done, Today says how much that was and what is still planned', () => {
    const end = courseEnd(course, units, done(units));
    expect(end).not.toBeNull();
    expect(end?.units).toBe(units.length);
    expect(end?.later).toBe(order.length - units.length);
    expect(end?.last.id).toBe(units[units.length - 1]?.id);
    expect(end?.stage).toBe(course.stages.find((s) => s.units.includes(units[units.length - 1]?.id as string))?.title_en);
  });

  test('a unit skipped as known counts as done', () => {
    const p = done(units);
    const first = units[0] as Unit;
    p.set(first.id, { unit: first, completed: new Map(), placedOut: true });
    expect(courseEnd(course, units, p)).not.toBeNull();
  });

  test('Path marks the last written unit', () => {
    expect(lastWritten(course, units)).toBe(units[units.length - 1]?.id);
    expect(lastWritten(course, [])).toBeUndefined();
  });
});
