/**
 * Support levels (SPK-17): scripted and cued are open from the start and a first run defaults to scripted; free
 * opens after one successful run that started at cued (or free) and never dropped to scripted. Stepping down costs
 * nothing; `lowestLevel` is kept only for this unlock. A check run starts at the highest open level.
 * A dialogue is unseen when this learner never ran it in a practice context (ASM-12).
 */
import type { AppEvent, DialogueRun, Level } from '../store/events';

export const LEVELS: readonly Level[] = ['scripted', 'cued', 'free'];

export const levelRank = (l: Level): number => LEVELS.indexOf(l);

function runs(events: readonly AppEvent[], dialogue: string): DialogueRun[] {
  return events.filter((e): e is DialogueRun => e.type === 'dialogue' && e.dialogue === dialogue);
}

/** A run succeeded when it completed with every success condition met. */
export function succeeded(run: DialogueRun, successIds?: readonly string[]): boolean {
  if (!run.completed) return false;
  return successIds ? successIds.every((id) => run.met.includes(id)) : true;
}

export function openLevels(events: readonly AppEvent[], dialogue: string, successIds?: readonly string[]): Level[] {
  const free = runs(events, dialogue).some(
    (r) => succeeded(r, successIds) && r.startLevel !== 'scripted' && r.lowestLevel !== 'scripted',
  );
  return free ? ['scripted', 'cued', 'free'] : ['scripted', 'cued'];
}

export function highestOpenLevel(events: readonly AppEvent[], dialogue: string, successIds?: readonly string[]): Level {
  const open = openLevels(events, dialogue, successIds);
  return open[open.length - 1] as Level;
}

/** Practice runs (task, rehearsal, rerun) make a dialogue seen; check runs do not. */
export function isUnseen(events: readonly AppEvent[], dialogue: string): boolean {
  // A rerun that kept its unseen mark is a check run that stepped down (the engine turns it into practice): the
  // learner is told to try again without hints, so that retry must still be able to count.
  return !runs(events, dialogue).some((r) => r.context !== 'check' && !(r.context === 'rerun' && r.unseen));
}

/** The level a run starts at: checks at the highest open level, a first run scripted, later runs cued. */
export function startLevel(events: readonly AppEvent[], dialogue: string, context: DialogueRun['context']): Level {
  if (context === 'check') return highestOpenLevel(events, dialogue);
  return runs(events, dialogue).length === 0 ? 'scripted' : 'cued';
}
