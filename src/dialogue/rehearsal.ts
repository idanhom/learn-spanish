/**
 * Rehearsals and check runs (MTH-17, MOT-23, ASM-12; mechanics "Rehearsal and checks").
 * Before a check run the engine offers 2 private rehearsals. A rehearsal of the check dialogue itself would make it
 * seen, so the check would never count as unseen content; the rehearsal runs the unit's anchor task dialogue instead
 * (skill feedback 102). The check run starts at the highest open level of the anchor (the check dialogue is never
 * practised, so its own free level could never open), with captions off and natural speed; it is unseen when the
 * check dialogue was never run in practice.
 */
import { CHECK_REHEARSALS } from '../config';
import type { ErrandFamily, Unit } from '../content/types';
import type { AppEvent, DialogueRun, Level } from '../store/events';
import { errandOf } from './errand';
import { highestOpenLevel, isUnseen, startLevel } from './levels';
import { usesName } from './support';

export interface RehearsalOffer {
  /** The dialogue to rehearse: the unit's anchor task */
  dialogue: string;
  /** Rehearsals still on offer before the next check run */
  remaining: number;
}

export function rehearsalOffer(unit: Unit, events: readonly AppEvent[]): RehearsalOffer {
  const anchor = unit.anchor_task.dialogue;
  const check = unit.check.cando_task;
  let since = 0;
  for (const e of events) {
    if (e.type !== 'dialogue') continue;
    if (e.dialogue === check && e.context === 'check') since = 0;
    else if (e.dialogue === anchor && e.context === 'rehearsal') since += 1;
  }
  return { dialogue: anchor, remaining: Math.max(0, CHECK_REHEARSALS - since) };
}

export interface RunSetup {
  dialogue: string;
  context: DialogueRun['context'];
  level: Level;
  unseen: boolean;
  /** False in a check run (S13) and in every run of an errand conversation (S43) */
  captions: boolean;
  /** Ask the learner's name once before this run (default Sam) */
  askName: boolean;
  /** Set when the dialogue is the conversation of an errand step (S42) */
  errand?: ErrandFamily;
}

function learnerName(events: readonly AppEvent[]): string | undefined {
  let name: string | undefined;
  for (const e of events) if (e.type === 'settings' && e.learnerName) name = e.learnerName;
  return name;
}

/** How a run of `dialogue` starts in `context`. */
export function runSetup(unit: Unit, dialogue: string, context: DialogueRun['context'], events: readonly AppEvent[]): RunSetup {
  const d = unit.dialogues.find((x) => x.id === dialogue);
  const success = d?.success.map((s) => s.id);
  const check = context === 'check';
  const level = check
    ? highestOpenLevel(events, unit.anchor_task.dialogue, unit.dialogues.find((x) => x.id === unit.anchor_task.dialogue)?.success.map((s) => s.id))
    : context === 'rerun' ? highestOpenLevel(events, dialogue, success) : startLevel(events, dialogue, context);
  const errand = errandOf(unit, dialogue);
  const setup: RunSetup = {
    dialogue, context, level, unseen: isUnseen(events, dialogue), captions: !check && errand === undefined,
    askName: d !== undefined && usesName(d) && learnerName(events) === undefined,
  };
  if (errand) setup.errand = errand;
  return setup;
}

export { learnerName };
