/**
 * The story player's order and story state, pure (mechanics "Story player", "Activity kinds as session steps";
 * GAM-10, GAM-12, MEM-12, APP-09). The DOM player in this folder walks the parts in order.
 * - `episode` (the unit's episode step): prediction beat, scenes in order with the branch after `after_scene`,
 *   the prediction resolved, the questions, the open question.
 * - `reencounter` and `route` (a re-encounter, the Story tab): the scenes again with the branch, no prediction and
 *   no questions; the branch replays the learner's latest choice when there is one.
 * - `replay` (a `replay` activity): only the listed scenes, in episode order. `listening`: one scene.
 */
import type { LexiconIndex } from '../content/lexicon';
import { glossesFor, resolveTokens } from '../content/resolve';
import type { Episode, Line, Scene, Unit } from '../content/types';
import { activePlaceouts } from '../store/placeouts';
import type { AppEvent, Step } from '../store/events';
import { unitProgress } from '../planner/progress';

export type StoryMode = 'episode' | 'reencounter' | 'route' | 'replay' | 'listening';

export type StoryPart =
  | { kind: 'prediction' }
  | { kind: 'scene'; scene: Scene }
  /** `ask` false replays the option chosen before */
  | { kind: 'branch'; ask: boolean }
  | { kind: 'resolution' }
  | { kind: 'questions' }
  | { kind: 'open' };

export interface PartOptions {
  /** Scene ids for `replay` and `listening` */
  scenes?: readonly string[] | undefined;
  /** The learner's latest branch option, if any */
  chosen?: number | undefined;
}

export function storyParts(ep: Episode, mode: StoryMode, o: PartOptions = {}): StoryPart[] {
  if (mode === 'replay' || mode === 'listening') {
    const ids = new Set(o.scenes ?? []);
    return ep.scenes.filter((s) => ids.has(s.id)).map((scene) => ({ kind: 'scene', scene }));
  }
  const parts: StoryPart[] = [];
  const full = mode === 'episode';
  if (full) parts.push({ kind: 'prediction' });
  const after = ep.branch ? (ep.scenes.some((s) => s.id === ep.branch?.after_scene) ? ep.branch.after_scene : ep.scenes.at(-1)?.id) : undefined;
  for (const scene of ep.scenes) {
    parts.push({ kind: 'scene', scene });
    if (scene.id === after) parts.push({ kind: 'branch', ask: full || o.chosen === undefined });
  }
  if (full) parts.push({ kind: 'resolution' }, { kind: 'questions' }, { kind: 'open' });
  return parts;
}

/** The latest branch option the learner chose in this episode (story state), or undefined. */
export function latestBranch(events: readonly AppEvent[], episode: string): number | undefined {
  let out: number | undefined;
  for (const e of events) if (e.type === 'branch' && e.episode === episode) out = e.option;
  return out;
}

/** Every line the player can show: scene lines, then each branch option's lines. */
export function allLines(ep: Episode): Line[] {
  return [...ep.scenes.flatMap((s) => s.lines), ...(ep.branch?.options.flatMap((o) => o.lines) ?? [])];
}

/** Lexemes and chunks the lines resolve to (the `exposure` with source `episode`, story player step 7). */
export function resolvedItems(lines: readonly Line[], unit: Unit, index: LexiconIndex): string[] {
  const g = glossesFor(unit, { episode: true });
  const out = new Set<string>();
  for (const l of lines) {
    for (const r of resolveTokens(l.es, index, unit.id, g)) if (r.res.kind === 'known' || r.res.kind === 'chunk') out.add(r.res.id);
  }
  return [...out];
}

/** The lines a learner met in a full play: every scene and the chosen branch option. */
export function playedLines(ep: Episode, option: number | undefined): Line[] {
  const branch = option === undefined ? [] : (ep.branch?.options[option]?.lines ?? []);
  return [...ep.scenes.flatMap((s) => s.lines), ...branch];
}

const episodeActivity = (u: Unit) => u.activities.find((a) => a.kind === 'episode')?.id;

/**
 * Units whose episode the learner has reached: its episode step completed in a session, or the unit placed out. A
 * playable scene takes the place of the episode's session, so then it opens once every session is done (S52).
 */
export function unlockedEpisodes(units: readonly Unit[], events: readonly AppEvent[]): Unit[] {
  const done = new Set<string>();
  for (const e of activePlaceouts(events)) if (e.type === 'step' && e.completed && (e.context === 'unit' || e.context === 'placeout')) done.add(e.activity);
  const progress = unitProgress(units.filter((u) => u.play), events.filter((e): e is Step => e.type === 'step'));
  return units.filter((u) => {
    if (progress.get(u.id)?.lastSessionDay !== undefined) return true;
    const a = episodeActivity(u);
    return a !== undefined && done.has(a);
  });
}

/** The transcript opens after the first full play: the episode step, a re-encounter or a replay of it completed. */
export function playedOnce(unit: Unit, events: readonly AppEvent[]): boolean {
  const a = episodeActivity(unit);
  return events.some((e) => e.type === 'step' && e.completed && e.context !== 'placeout' && (e.activity === a || e.activity === unit.episode.id));
}

/** Prediction resolved (story player step 5): the guess and the story's answer as option texts. */
export function resolution(ep: Episode, guess: number): { guess: string; answer: string; correct: boolean } {
  const opts = ep.prediction.options;
  return { guess: opts[guess] ?? '', answer: opts[ep.prediction.answer] ?? '', correct: guess === ep.prediction.answer };
}
