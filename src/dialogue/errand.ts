/**
 * Errand conversations (decisions S42 to S44). An errand step is two activities of a unit's last session: a
 * `pretask` tagged with a family (the answers by ear) and a `task` tagged with it (a short information gap with a
 * stranger). The conversation is the task's dialogue. The anchor task may name a family too, which only says what
 * kind of task the unit has: it keeps its captions and its re-encounters.
 * - S43: every run of an errand conversation starts with the partner's text hidden.
 * - S44: it comes back once as a re-encounter with the same content; once run, it is also listed for redoing.
 * - S42: its card holds the rare words of the conversation, glossed, never scheduled.
 */
import type { CardWord, Dialogue, ErrandFamily, Unit } from '../content/types';
import type { AppEvent } from '../store/events';

/** The family of the errand conversation `dialogue`, or undefined for any other dialogue (the anchor task included). */
export function errandOf(unit: Pick<Unit, 'activities' | 'anchor_task'>, dialogue: string): ErrandFamily | undefined {
  if (dialogue === unit.anchor_task.dialogue) return undefined;
  return unit.activities.find((a) => a.kind === 'task' && a.dialogue === dialogue && a.errand !== undefined)?.errand;
}

export function cardWords(dialogue: Pick<Dialogue, 'card'>): CardWord[] {
  return dialogue.card ?? [];
}

const ranDialogues = (events: readonly AppEvent[]): Set<string> => new Set(events.flatMap((e) => (e.type === 'dialogue' ? [e.dialogue] : [])));

/** True while `id` is some unit's check dialogue and no check run of it exists (ASM-12, ASM-13). */
export function reservedForCheck(units: readonly Pick<Unit, 'check'>[], events: readonly AppEvent[], id: string): boolean {
  if (!units.some((u) => u.check.cando_task === id)) return false;
  return !events.some((e) => e.type === 'dialogue' && e.dialogue === id && e.context === 'check');
}

export interface RedoEntry {
  /** Dialogue id */
  id: string;
  /** A can-do's `you_en`, or the errand conversation's title */
  text: string;
  /** Unit title */
  unit: string;
  errand?: ErrandFamily;
}

/** The errand conversations of `unit` that the learner has run, in file order. */
export function errandsToRedo(unit: Unit, events: readonly AppEvent[]): RedoEntry[] {
  const ran = ranDialogues(events);
  const out: RedoEntry[] = [];
  for (const d of unit.dialogues) {
    const errand = errandOf(unit, d.id);
    if (errand && ran.has(d.id) && !reservedForCheck([unit], events, d.id)) out.push({ id: d.id, text: d.title_en, unit: unit.title, errand });
  }
  return out;
}

/**
 * What the Practice tab offers to run again, unit by unit in course order: the can-do conversations already run
 * (never a check dialogue before its check), then the unit's errand conversations already run.
 */
export function conversationsToRedo(units: readonly Unit[], events: readonly AppEvent[]): RedoEntry[] {
  const ran = ranDialogues(events);
  return units.flatMap((u) => {
    const candos = u.cando.flatMap((c): RedoEntry[] => (c.task && ran.has(c.task) && !reservedForCheck(units, events, c.task) ? [{ id: c.task, text: c.you_en, unit: u.title }] : []));
    const listed = new Set(candos.map((c) => c.id));
    return [...candos, ...errandsToRedo(u, events).filter((e) => !listed.has(e.id))];
  });
}
