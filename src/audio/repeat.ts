/**
 * A clip played `times` times in a row with a pause between plays (a new word plays twice, VOC-08; the pause makes
 * two plays sound like two, not a loop). The loop ends early when a play does not reach its end (stopped by another
 * play, or an error) or when `stopped()` says so (the learner tapped Play, or the screen went away). Pure: the caller
 * passes the play and the wait.
 */
import type { PlayResult } from './player';

/** Returns true when every play reached its end. */
export async function playRepeated(
  times: number,
  play: (i: number) => Promise<PlayResult>,
  wait: (ms: number) => Promise<void>,
  gapMs: number,
  stopped: () => boolean,
): Promise<boolean> {
  for (let i = 0; i < times; i++) {
    if (stopped()) return false;
    if (i > 0 && gapMs > 0) {
      await wait(gapMs);
      if (stopped()) return false;
    }
    if ((await play(i)) !== 'played') return false;
  }
  return !stopped();
}
