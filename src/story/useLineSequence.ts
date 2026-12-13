/**
 * Lines played in sequence (story player step 2; SPE-05, LIS-23): a "Play" tap unlocks audio and starts at the next
 * line not yet played; lines then follow with 400 ms gaps in their speakers' voices. Pause stops the clip and the
 * sequence; "Replay line" and "Previous line" play one line. A line counts as played when its clip ended, or at
 * once when it has no clip (the text is all there is). `finished` is true once every line has played.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { PlaybackRate } from '../app/prefs';
import { playText, stopAudio, unlockAudio } from '../audio/player';
import { LINE_GAP_MS } from '../config';

export interface LineClip {
  text: string;
  voice?: string | undefined;
}

export interface LineSequence {
  /** Line playing now, or the last one played; -1 before the first */
  current: number;
  playing: boolean;
  played: ReadonlySet<number>;
  finished: boolean;
  play: () => void;
  pause: () => void;
  replay: () => void;
  previous: () => void;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useLineSequence(lines: readonly LineClip[], rate?: PlaybackRate): LineSequence {
  const [current, setCurrent] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState<ReadonlySet<number>>(new Set());
  const run = useRef(0);
  const alive = useRef(true);
  const done = useRef(new Set<number>());

  useEffect(() => () => {
    alive.current = false;
    run.current += 1;
    stopAudio();
  }, []);

  const mark = (i: number) => {
    done.current.add(i);
    setPlayed(new Set(done.current));
  };

  const from = async (start: number, single: boolean) => {
    unlockAudio();
    const id = ++run.current;
    setPlaying(true);
    for (let j = start; j < lines.length; j++) {
      const line = lines[j] as LineClip;
      setCurrent(j);
      const r = await playText(line.text, { voice: line.voice, rate });
      if (!alive.current || id !== run.current) return;
      if (r === 'stopped' || r === 'locked') break;
      mark(j);
      if (single || j === lines.length - 1) break;
      await sleep(LINE_GAP_MS);
      if (!alive.current || id !== run.current) return;
    }
    setPlaying(false);
  };

  const nextUnplayed = () => {
    for (let i = 0; i < lines.length; i++) if (!done.current.has(i)) return i;
    return 0;
  };

  return {
    current, playing, played, finished: lines.length > 0 && played.size >= lines.length,
    play: () => void from(nextUnplayed(), false),
    pause: () => {
      run.current += 1;
      stopAudio();
      setPlaying(false);
    },
    replay: () => void from(Math.max(0, current), true),
    previous: () => void from(Math.max(0, current - 1), true),
  };
}
