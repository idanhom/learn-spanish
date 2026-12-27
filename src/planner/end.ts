/**
 * Where the written course stops. The course map holds more units than are written; a learner who has done every
 * lesson of every written unit is told so in plain words (how much that was, what is still planned), with what to do
 * next, where Today used to say only that nothing new is planned. Pure.
 */
import type { Course } from '../content/course-types';
import type { Unit, UnitId } from '../content/types';
import type { UnitProgress } from './progress';

export interface CourseEnd {
  /** Written units, all done */
  units: number;
  /** Units of the course map that are not written yet */
  later: number;
  /** The last written unit */
  last: Unit;
  /** The stage the last written unit belongs to */
  stage: string;
}

/** The last written unit in course order. */
export function lastWritten(course: Course, units: readonly Unit[]): UnitId | undefined {
  const written = new Set(units.map((u) => u.id));
  return course.stages.flatMap((s) => s.units).filter((id) => written.has(id)).pop();
}

/** Set once every lesson of every written unit is done (or its unit was skipped as known); null before that. */
export function courseEnd(course: Course, units: readonly Unit[], progress: ReadonlyMap<UnitId, UnitProgress>): CourseEnd | null {
  const lastId = lastWritten(course, units);
  const last = units.find((u) => u.id === lastId);
  if (!last) return null;
  const all = units.every((u) => {
    const p = progress.get(u.id);
    return p?.lastSessionDay !== undefined || p?.placedOut === true;
  });
  if (!all) return null;
  const total = course.stages.reduce((n, s) => n + s.units.length, 0);
  return { units: units.length, later: total - units.length, last, stage: course.stages.find((s) => s.units.includes(last.id))?.title_en ?? '' };
}
