/**
 * Step runners that later parts provide. Part 3b registers the story player (`episode`, `replay`, `listening`,
 * episode re-encounters) and the dialogue UI (`task`, `pretask`, dialogue re-encounters, the check's can-do
 * dialogue). Until a runner is registered the session shows a "skip for now" step, which leaves the step
 * incomplete so it comes back next time (mechanics: a step left midway restarts from its beginning).
 */
import type { ComponentType } from 'preact';
import type { SessionStep } from '../planner/types';
import type { SessionRun } from './session';

export type StepRunnerKey =
  | 'episode' | 'replay' | 'listening' | 'reencounter_episode' | 'task' | 'pretask' | 'reencounter_dialogue' | 'check_dialogue';

export interface StepRunnerProps {
  step: SessionStep;
  run: SessionRun;
  /** `completed` false leaves the step open for next time */
  onDone: (completed: boolean) => void;
}

const runners = new Map<StepRunnerKey, ComponentType<StepRunnerProps>>();

export function registerStepRunner(key: StepRunnerKey, runner: ComponentType<StepRunnerProps>): void {
  runners.set(key, runner);
}

export function stepRunner(key: StepRunnerKey): ComponentType<StepRunnerProps> | undefined {
  return runners.get(key);
}
