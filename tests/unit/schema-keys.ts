/**
 * Helpers for the type-mirror tests. `k<X>({...})` must list every key of X (the compiler rejects a missing or
 * extra key); `at(schema, path)` lists the schema's property names at a dotted path (`[]` for items, a number
 * for a oneOf branch, `$defs` for definitions). The skill folder comes from LEARN_SPANISH_SKILL, else the
 * sibling checkout ../agent-skills/skills/learn-spanish-app; without it the comparisons are skipped.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type Keys<X> = { [K in keyof Required<X>]: true };
export const k = <X>(r: Keys<X>): string[] => Object.keys(r).sort();
export type Obj<X> = Extract<X, object>;

const SKILL = process.env.LEARN_SPANISH_SKILL ?? resolve('..', 'agent-skills/skills/learn-spanish-app');
export const hasSkill = existsSync(resolve(SKILL, 'schemas/unit.schema.json'));

export type Schema = { properties?: Record<string, Schema>; items?: Schema; oneOf?: Schema[]; $defs?: Record<string, Schema> };
export const load = (f: string): Schema => JSON.parse(readFileSync(resolve(SKILL, 'schemas', f), 'utf8')) as Schema;

export function at(s: Schema, path: string): string[] {
  let cur: Schema | undefined = s;
  for (const p of path.split('.').filter(Boolean)) {
    if (p === '[]') cur = cur?.items;
    else if (/^\d+$/.test(p)) cur = cur?.oneOf?.[Number(p)];
    else if (p === '$defs') cur = { properties: cur?.$defs ?? {} };
    else cur = cur?.properties?.[p];
  }
  return Object.keys(cur?.properties ?? {}).sort();
}
