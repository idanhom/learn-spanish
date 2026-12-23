/**
 * The one list of the unit page (S59): a row for each session, with its scene when it has one. At most one row is
 * the main button: the next session. The classic lesson of a scene is a link in that row. In a preview (S51) every
 * row opens and none is marked. Pure.
 */
import type { Unit } from '../content/types';

type Scene = NonNullable<Unit['play']>['scenes'][number];

export interface RowsInput {
  unit: Unit;
  /** Scheduling day each session was completed */
  completed: ReadonlyMap<number, string>;
  skipped: boolean;
  /** The course's next session when it is in this unit */
  next: { n: number; open: boolean; opensOn?: string | undefined } | null;
  preview: boolean;
}

export interface UnitRow {
  n: number;
  title: string;
  scene?: Scene;
  state: 'open' | 'done' | 'next' | 'opens' | 'later' | 'skipped';
  day?: string;
  opensOn?: string;
  /** What the row's button starts */
  action: 'scene' | 'session' | null;
  main: boolean;
  /** Offer the classic lesson beside the scene */
  classic: boolean;
}

export function unitRows({ unit, completed, skipped, next, preview }: RowsInput): UnitRow[] {
  const scenes = unit.play?.scenes ?? [];
  return unit.sessions.map((s) => {
    const at = scenes.findIndex((x) => x.session === s.n);
    const scene = scenes[at];
    const before = scenes[at - 1];
    const day = completed.get(s.n);
    const isNext = next?.n === s.n;
    const startable = preview || (isNext && next.open);
    // Scenes go in order, and the next one may be played the same day.
    const playable = scene !== undefined && (preview || !before || completed.has(before.session));
    const action = playable ? 'scene' : startable && !scene ? 'session' : null;
    const row: UnitRow = {
      n: s.n, title: scene?.title_en ?? s.title_en, action, main: !preview && isNext && action !== null,
      classic: scene !== undefined && startable,
      state: preview ? 'open' : skipped ? 'skipped' : day ? 'done' : !isNext ? 'later' : next.open || playable ? 'next' : next.opensOn ? 'opens' : 'later',
    };
    if (scene) row.scene = scene;
    if (row.state === 'done' && day) row.day = day;
    if (row.state === 'opens' && next?.opensOn) row.opensOn = next.opensOn;
    return row;
  });
}
