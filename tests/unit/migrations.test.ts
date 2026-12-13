import 'fake-indexeddb/auto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { EVENT_SCHEMA } from '../../src/config';
import { schedulingDay } from '../../src/core/day';
import { MigrationError, migrate, migrateLog, migrateWith, STEPS } from '../../src/store/migrations';
import { EventStore } from '../../src/store/writer';

const FIXTURES = 'tests/fixtures/events';
const logs = readdirSync(FIXTURES)
  .filter((f) => /^schema-\d+\.json$/.test(f))
  .map((f) => [Number(/\d+/.exec(f)?.[0]), JSON.parse(readFileSync(`${FIXTURES}/${f}`, 'utf8')) as unknown[]] as const);

describe('migrations (ARC-30)', () => {
  test('there is a fixture log for every past and current schema version', () => {
    const versions = logs.map(([v]) => v).sort();
    expect(versions).toEqual(Array.from({ length: EVENT_SCHEMA }, (_, i) => i + 1));
    for (let v = 1; v < EVENT_SCHEMA; v++) expect(STEPS[v], `step ${v}`).toBeTypeOf('function');
  });

  test.each(logs)('the schema-%i fixture log migrates to the current schema', (_v, log) => {
    const out = migrateLog(log);
    expect(out).toHaveLength(log.length);
    for (const e of out) {
      expect(e.schema).toBe(EVENT_SCHEMA);
      expect(e.day).toBe(schedulingDay(e.ts));
    }
  });

  test('the schema-1 fixture survives a store round trip unchanged', async () => {
    const [, log] = logs.find(([v]) => v === 1) ?? [1, []];
    const s = await EventStore.open({ name: 'test-migrate-roundtrip' });
    for (const e of migrateLog(log)) await s.db.put('events', e);
    expect(await s.all()).toEqual(migrateLog(log));
  });

  test('a newer schema is refused, as are malformed events', () => {
    expect(() => migrate({ id: 'x', schema: EVENT_SCHEMA + 1 })).toThrow(MigrationError);
    expect(() => migrate({ id: 'x', type: 'review' })).toThrow(/schema/);
    expect(() => migrate('x')).toThrow(MigrationError);
    expect(() => migrate({ id: 'x', type: 'nope', ts: 1, day: 'd', dev: 'd', seq: 1, app: 'a', schema: 1 })).toThrow(/unknown type/);
    expect(() => migrate({ id: 'x', type: 'kit', ts: 1, dev: 'd', seq: 1, app: 'a', schema: 1 })).toThrow(/lacks day/);
  });

  test('steps run in order from the event schema up to the current one', () => {
    const steps = {
      1: (e: Record<string, unknown>) => ({ ...e, renamed: e.old }),
      2: (e: Record<string, unknown>) => ({ ...e, extra: true }),
    };
    expect(migrateWith({ id: 'a', schema: 1, old: 5 }, steps, 3)).toEqual({ id: 'a', schema: 3, old: 5, renamed: 5, extra: true });
    expect(migrateWith({ id: 'b', schema: 2 }, steps, 3)).toEqual({ id: 'b', schema: 3, extra: true });
    expect(() => migrateWith({ id: 'c', schema: 1 }, {}, 2)).toThrow(/no migration from schema 1/);
  });
});
