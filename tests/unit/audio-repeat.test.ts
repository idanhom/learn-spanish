import { describe, expect, test } from 'vitest';
import { playRepeated } from '../../src/audio/repeat';
import type { PlayResult } from '../../src/audio/player';

/** A recorder of plays and waits, in order. */
function harness(results: PlayResult[], stopAfter = Infinity) {
  const log: string[] = [];
  let plays = 0;
  return {
    log,
    play: async (i: number): Promise<PlayResult> => {
      plays += 1;
      log.push(`play ${i}`);
      return results[i] ?? 'played';
    },
    wait: async (ms: number) => {
      log.push(`wait ${ms}`);
    },
    stopped: () => plays >= stopAfter,
  };
}

describe('a play repeated with a pause between (new words, VOC-08)', () => {
  test('two plays with one pause between them, none after the last', async () => {
    const h = harness([]);
    expect(await playRepeated(2, h.play, h.wait, 900, h.stopped)).toBe(true);
    expect(h.log).toEqual(['play 0', 'wait 900', 'play 1']);
  });

  test('one play needs no pause', async () => {
    const h = harness([]);
    expect(await playRepeated(1, h.play, h.wait, 900, h.stopped)).toBe(true);
    expect(h.log).toEqual(['play 0']);
  });

  test('a tap takes over: the loop stops after the play in progress', async () => {
    const h = harness([], 1);
    expect(await playRepeated(2, h.play, h.wait, 900, h.stopped)).toBe(false);
    expect(h.log).toEqual(['play 0']);
  });

  test('a play that was stopped or failed ends the loop', async () => {
    for (const r of ['stopped', 'error'] as const) {
      const h = harness([r]);
      expect(await playRepeated(2, h.play, h.wait, 900, h.stopped), r).toBe(false);
      expect(h.log).toEqual(['play 0']);
    }
  });

  test('a tap during the pause stops the next play', async () => {
    let tapped = false;
    const log: string[] = [];
    const done = await playRepeated(
      2,
      async (i) => {
        log.push(`play ${i}`);
        return 'played';
      },
      async () => {
        tapped = true;
      },
      900,
      () => tapped,
    );
    expect(done).toBe(false);
    expect(log).toEqual(['play 0']);
  });
});
