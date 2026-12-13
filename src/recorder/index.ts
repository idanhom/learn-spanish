/**
 * Recorder (checklist item 11): loaded as its own chunk after first paint (ARC-29 budgets), it fills the exercise
 * hooks and deletes expired recordings once the store is open (SPE-17: 30 days unless pinned).
 */
import { effect } from '@preact/signals';
import { clock, store } from '../app/state';
import { comparer, recorder } from '../exercises/hooks';
import { Compare } from './Compare';
import { Recorder } from './Recorder';
import { pruneRecordings } from './storage';

export function installRecorder(): void {
  recorder.value = Recorder;
  comparer.value = Compare;
  let pruned = false;
  effect(() => {
    const s = store.value;
    if (!s || pruned) return;
    pruned = true;
    void pruneRecordings(s, clock.now()).catch(() => undefined);
  });
}
