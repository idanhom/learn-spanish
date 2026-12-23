/**
 * Which choice Today shows as its one main button, and which wait behind "Other ways to start" (S57). With a session
 * left part-way, Resume is the main button; else a half-done "Find where to start" is (`testing`). The classic lesson
 * beside a scene is a link of its own. Pure.
 */
import type { Choice } from '../planner';

export interface TodayLayout {
  main: Choice | null;
  others: Choice[];
  /** The choice whose classic lesson the link opens */
  classic: Choice | null;
}

export function todayLayout(choices: readonly Choice[], paused: boolean, testing = false): TodayLayout {
  const main = paused ? null : ((testing && choices.find((c) => c.kind === 'skip')) || choices[0] || null);
  return {
    main,
    others: choices.filter((c) => c !== main),
    classic: choices.find((c) => c.scene) ?? null,
  };
}
