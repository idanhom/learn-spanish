/**
 * "Practise with a person" (SPK-22, SPK-27, ASM-24; mechanics "Mission and prep pack"): when the pack of a unit
 * opens, what Today offers once no lesson is left, the lengths the introduction is said at, and the `conversation`
 * event that keeps the partner's ratings. The ratings are self-reported: they gate nothing and verify no can-do.
 * Pure.
 */
import type { Cando, Unit, UnitId } from '../content/types';
import type { UnitProgress } from '../planner/progress';
import type { AppEvent, EventInput } from '../store/events';

/** The introduction is said three times, shorter each time (seconds; shown as text, never as a countdown). */
export const INTRO_TARGETS_S = [60, 45, 30] as const;
/** The retelling right after the conversation (seconds). */
export const RETELL_TARGET_S = 60;
/** A take here stops on its own after two minutes: twice the longest aim, where an item's take stops at 30 seconds. */
export const PERSON_TAKE_MAX_MS = 120_000;
/** Comprehensibility as the partner rates it: 1 (very hard to understand) to 9 (very easy). */
export const COMPREHENSIBILITY_MAX = 9;
const MINUTES_MAX = 24 * 60;

/** A pack opens once every lesson of its unit is done or the unit was skipped as known; a preview opens it. */
export function packOpen(unit: Unit, p: UnitProgress | undefined, preview = false): boolean {
  if (!unit.prep_pack) return false;
  return preview || p?.lastSessionDay !== undefined || p?.placedOut === true;
}

/** The newest unit in course order whose pack is open. */
export function openPack(units: readonly Unit[], progress: ReadonlyMap<UnitId, UnitProgress>, preview = false): Unit | undefined {
  return [...units].reverse().find((u) => packOpen(u, progress.get(u.id), preview));
}

/** The goals the pack names, in its order. The pack of a review unit also names goals of earlier units. */
export function packCandos(units: readonly Unit[], unit: Unit): Cando[] {
  const byId = new Map(units.flatMap((u) => u.cando).map((c) => [c.id, c]));
  return (unit.prep_pack?.cando ?? []).flatMap((id) => byId.get(id) ?? []);
}

export function lengthParts(durMs: number): { minutes: number; seconds: number } {
  const s = Math.max(1, Math.round(durMs / 1000));
  return { minutes: Math.floor(s / 60), seconds: s % 60 };
}

export interface Ratings {
  /** As typed */
  minutes: string;
  partner: 'in_person' | 'remote';
  taskDone: boolean | null;
  comprehensibility: number | null;
  switches: number | null;
}

/** The event of one conversation, or null when the minutes are missing or a rating is off its scale. */
export function conversationEvent(unit: UnitId, r: Ratings): Extract<EventInput, { type: 'conversation' }> | null {
  const raw = Number(r.minutes.trim().replace(',', '.'));
  if (r.minutes.trim() === '' || !Number.isFinite(raw)) return null;
  const minutes = Math.round(raw);
  if (minutes < 1 || minutes > MINUTES_MAX) return null;
  const c = r.comprehensibility;
  if (c !== null && (!Number.isInteger(c) || c < 1 || c > COMPREHENSIBILITY_MAX)) return null;
  const s = r.switches;
  if (s !== null && (!Number.isInteger(s) || s < 0)) return null;
  return {
    type: 'conversation', unit, minutes, partner: r.partner,
    ...(r.taskDone !== null ? { taskDone: r.taskDone } : {}),
    ...(c !== null ? { comprehensibility: c } : {}),
    ...(s !== null ? { switches: s } : {}),
  };
}

/** How many conversations were logged from the pack of this unit. */
export function packsLogged(events: readonly AppEvent[], unit: UnitId): number {
  return events.filter((e) => e.type === 'conversation' && e.unit === unit).length;
}
