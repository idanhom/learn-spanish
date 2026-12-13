import { describe, expect, test } from 'vitest';
import { content, course } from '../../src/content';
import { checkCourse, checkUnit, ContentLoader, unitIdOfPath } from '../../src/content/loader';
import fixtureCourseRaw from '../fixtures/content/course.json';

const fixture = () =>
  new ContentLoader(checkCourse(fixtureCourseRaw), import.meta.glob('/tests/fixtures/content/units/*.json', { import: 'default' }));

describe('content loader on the real course', () => {
  test('loads every authored unit in course order with schema 1', async () => {
    const ids = content.available();
    expect(ids.length).toBeGreaterThanOrEqual(11);
    expect(ids.slice(0, 11)).toEqual([
      'L0-U01', 'L0-U02', 'L0-U03', 'L0-U04', 'L0-U05', 'L0-U06', 'L1-U01', 'L1-U02', 'L1-U03', 'L1-U04', 'L1-U05',
    ]);
    for (const id of ids) {
      const r = await content.load(id);
      expect(r.status, id).toBe('ok');
      if (r.status !== 'ok') continue;
      expect(r.unit.id).toBe(id);
      expect(r.unit.schema).toBe(1);
      expect(r.unit.lexicon.length).toBeGreaterThan(0);
      expect(r.unit.sessions.length).toBeGreaterThanOrEqual(3);
      expect(r.unit.dialogues.map((d) => d.id)).toContain(r.unit.anchor_task.dialogue);
    }
  });

  test('a listed unit without a file is missing, never an error', async () => {
    const later = course.stages.flatMap((s) => s.units).find((id) => !content.has(id));
    expect(later).toBeDefined();
    expect(await content.load(later as string)).toEqual({ status: 'missing' });
  });

  test('loads are cached', async () => {
    expect(content.load('L0-U01')).toBe(content.load('L0-U01'));
  });

  test('every activity kind and item type in the real units is one the types know', async () => {
    const units = await content.loadAll();
    const kinds = new Set<string>();
    const types = new Set<string>();
    for (const u of units.values()) {
      for (const a of u.activities) {
        kinds.add(a.kind);
        for (const it of a.items ?? []) types.add(it.type);
      }
      for (const it of [...u.check.items, ...u.check.free_response, ...u.episode.questions]) types.add(it.type);
    }
    const knownKinds = ['prequestions', 'episode', 'words', 'sound', 'grammar', 'decode', 'dictation', 'task', 'fluency',
      'personal', 'deconstruction', 'review', 'pretask', 'focus', 'replay'];
    for (const k of kinds) expect(knownKinds).toContain(k);
    expect(types.size).toBeGreaterThan(8);
  });
});

describe('content loader on the fixture', () => {
  test('loads the example unit and marks the unwritten one as coming later', async () => {
    const f = fixture();
    expect(f.order).toEqual(['L0-U01', 'L0-U02']);
    const u = await f.load('L0-U01');
    expect(u.status).toBe('ok');
    expect(await f.load('L0-U02')).toEqual({ status: 'missing' });
    expect((await f.loadAll()).size).toBe(1);
  });
});

describe('pack checks', () => {
  test('a pack with another schema is a content error, not a crash', () => {
    expect(checkUnit({ schema: 2, id: 'L0-U01' }, 'L0-U01')).toMatchObject({ status: 'error' });
    expect(checkUnit({ schema: 1, id: 'L0-U02' }, 'L0-U01')).toMatchObject({ status: 'error' });
    expect(checkUnit(null, 'L0-U01')).toMatchObject({ status: 'error' });
    expect(checkUnit([], 'L0-U01')).toMatchObject({ status: 'error' });
  });

  test('a failing module import is reported per unit', async () => {
    const c = checkCourse({ schema: 1, stages: [{ units: ['L0-U01'] }] });
    const loader = new ContentLoader(c, { '/content/units/L0-U01.json': () => Promise.reject(new Error('offline')) });
    expect(await loader.load('L0-U01')).toEqual({ status: 'error', message: 'L0-U01: offline' });
  });

  test('course checks', () => {
    expect(() => checkCourse({ schema: 2, stages: [] })).toThrow(/schema/);
    expect(() => checkCourse('x')).toThrow();
  });

  test('unit ids come from file names', () => {
    expect(unitIdOfPath('/content/units/L1-U05.json')).toBe('L1-U05');
  });
});
