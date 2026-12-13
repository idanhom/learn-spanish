/**
 * Content loader (ARC-04, APP-07). The course is passed in eagerly; units come from an `import.meta.glob` map so
 * each unit is its own chunk. Unit order is the order of `course.stages[].units`; a listed unit without a file is
 * "Coming later", never an error. A pack whose `schema` is not 1 is a visible content error, never a crash.
 */
import type { Course, Unit, UnitId } from './types';
import { buildLexiconIndex, type LexiconIndex } from './lexicon';

/** What `import.meta.glob(pattern, { import: 'default' })` returns. */
export type UnitModules = Record<string, () => Promise<unknown>>;

export type UnitLoad =
  | { status: 'ok'; unit: Unit }
  | { status: 'missing' }
  | { status: 'error'; message: string };

export class ContentError extends Error {
  override name = 'ContentError';
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Check the course manifest shape the shell relies on; throws ContentError otherwise. */
export function checkCourse(raw: unknown): Course {
  if (!isObject(raw)) throw new ContentError('course.json is not an object');
  if (raw.schema !== 1) throw new ContentError(`course.json has schema ${String(raw.schema)}, expected 1`);
  if (!Array.isArray(raw.stages)) throw new ContentError('course.json has no stages');
  return raw as unknown as Course;
}

/** Check one unit pack: schema 1 and the id the course expects. */
export function checkUnit(raw: unknown, id: UnitId): UnitLoad {
  if (!isObject(raw)) return { status: 'error', message: `${id}: not an object` };
  if (raw.schema !== 1) return { status: 'error', message: `${id}: schema ${String(raw.schema)}, expected 1` };
  if (raw.id !== id) return { status: 'error', message: `${id}: file holds unit ${String(raw.id)}` };
  return { status: 'ok', unit: raw as unknown as Unit };
}

/** `/content/units/L0-U01.json` to `L0-U01`. */
export function unitIdOfPath(path: string): UnitId {
  const base = path.slice(path.lastIndexOf('/') + 1);
  return base.endsWith('.json') ? base.slice(0, -5) : base;
}

export class ContentLoader {
  readonly order: UnitId[];
  private readonly modules = new Map<UnitId, () => Promise<unknown>>();
  private readonly cache = new Map<UnitId, Promise<UnitLoad>>();
  private index: Promise<LexiconIndex> | undefined;

  constructor(
    readonly course: Course,
    modules: UnitModules,
  ) {
    this.order = course.stages.flatMap((s) => s.units);
    for (const [path, load] of Object.entries(modules)) this.modules.set(unitIdOfPath(path), load);
  }

  /** True when the unit is listed and its file exists. */
  has(id: UnitId): boolean {
    return this.modules.has(id) && this.order.includes(id);
  }

  /** Units that are listed and have a file, in course order. */
  available(): UnitId[] {
    return this.order.filter((id) => this.modules.has(id));
  }

  load(id: UnitId): Promise<UnitLoad> {
    const hit = this.cache.get(id);
    if (hit) return hit;
    const mod = this.modules.get(id);
    const p: Promise<UnitLoad> = !mod
      ? Promise.resolve({ status: 'missing' })
      : mod().then(
          (raw) => checkUnit(raw, id),
          (e: unknown) => ({ status: 'error', message: `${id}: ${e instanceof Error ? e.message : String(e)}` }),
        );
    this.cache.set(id, p);
    return p;
  }

  /** Every available unit that loads cleanly, keyed by id. Errors are skipped (shown per unit by `load`). */
  async loadAll(): Promise<Map<UnitId, Unit>> {
    const loads = await Promise.all(this.available().map(async (id) => [id, await this.load(id)] as const));
    const out = new Map<UnitId, Unit>();
    for (const [id, r] of loads) if (r.status === 'ok') out.set(id, r.unit);
    return out;
  }

  /** The lexicon index over every unit, built once (at idle time after first paint, by the caller). */
  lexicon(): Promise<LexiconIndex> {
    this.index ??= this.loadAll().then((units) => buildLexiconIndex(this.course, units));
    return this.index;
  }
}
