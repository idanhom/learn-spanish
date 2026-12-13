/**
 * Event migrations (ARC-30): `migrate(event)` lifts an event from any past schema version to the current one,
 * one step at a time, and refuses a newer schema. Schema 1 is the first version, so there are no steps yet;
 * when the event shape changes, bump EVENT_SCHEMA in config.ts, add `STEPS[old]`, and add a fixture log
 * `tests/fixtures/events/schema-<old>.json` to the migration test.
 */
import { EVENT_SCHEMA } from '../config';
import { EVENT_TYPES, type AppEvent } from './events';

export type RawEvent = Record<string, unknown>;
/** `steps[n]` turns a schema-n event into a schema-(n + 1) event. */
export type MigrationSteps = Readonly<Record<number, (e: RawEvent) => RawEvent>>;

export const STEPS: MigrationSteps = {};

export class MigrationError extends Error {
  override name = 'MigrationError';
}

const REQUIRED = ['id', 'type', 'ts', 'day', 'dev', 'seq', 'app', 'schema'] as const;

/** Migrate with explicit steps and target version (the mechanism, tested on its own). */
export function migrateWith(raw: unknown, steps: MigrationSteps, current: number): RawEvent {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new MigrationError('event is not an object');
  let e = { ...(raw as RawEvent) };
  const from = e.schema;
  if (typeof from !== 'number' || !Number.isInteger(from) || from < 1) {
    throw new MigrationError(`event ${String(e.id)} has no valid schema`);
  }
  if (from > current) throw new MigrationError(`event ${String(e.id)} has schema ${from}, newer than ${current}`);
  for (let v = from; v < current; v++) {
    const step = steps[v];
    if (!step) throw new MigrationError(`no migration from schema ${v}`);
    e = { ...step(e), schema: v + 1 };
  }
  return e;
}

/** Lift one stored or imported event to the current schema and check its base fields. */
export function migrate(raw: unknown): AppEvent {
  const e = migrateWith(raw, STEPS, EVENT_SCHEMA);
  for (const f of REQUIRED) if (e[f] === undefined) throw new MigrationError(`event ${String(e.id)} lacks ${f}`);
  if (!(EVENT_TYPES as readonly unknown[]).includes(e.type)) {
    throw new MigrationError(`event ${String(e.id)} has unknown type ${String(e.type)}`);
  }
  return e as unknown as AppEvent;
}

/** Migrate a whole log; refuses it when any event is newer than this app (import refuses newer, ARC-10). */
export function migrateLog(raw: readonly unknown[]): AppEvent[] {
  return raw.map(migrate);
}
