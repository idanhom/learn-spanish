/**
 * The new words of a scene on one slip of paper (S56), up to three, right before the line that uses them: the word, its
 * meaning and a play button each. They play one after the other, once; a tap on any of them stops that. Each word is
 * logged as the word card logs it (`exposure`, source `intro`), which starts its reviews, once per visit to the scene.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { SessionRun } from '../app/session';
import { events } from '../app/state';
import { CarrierNote } from '../audio/CarrierNote';
import { PlayButton } from '../audio/PlayButton';
import { INTRO_AUDIO_GAP_MS } from '../config';
import { t } from '../copy';
import { firstWords } from '../planner/intro';
import { Foot } from '../ui/Foot';
import type { SlipWord } from './slip';

export function NewWords({ words, run, scene, beat, onDone }: { words: SlipWord[]; run: SessionRun; scene: string; beat: string; onDone: () => void }) {
  // Asked before this slip writes its own exposures.
  const [first] = useState(() => firstWords(events.value));
  const [now, setNow] = useState(0);
  const tapped = useRef(false);
  const written = useRef<Promise<unknown>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const key = `slip:${scene}:${beat}`;
    if (!run.seen.has(key)) {
      run.seen.add(key);
      written.current = run.writeAll(words.map((w) => ({ type: 'exposure' as const, items: [w.id], source: 'intro' as const, ref: scene })));
      run.families.push(...words.map((w) => w.id));
    }
    return () => clearTimeout(timer.current);
  }, []);
  const ended = (i: number) => {
    if (i !== now || tapped.current) return;
    timer.current = setTimeout(() => {
      if (!tapped.current) setNow(i + 1);
    }, INTRO_AUDIO_GAP_MS);
  };
  const next = async () => {
    await written.current;
    onDone();
  };
  return (
    <>
      <ul class="slip">
        {words.map((w, i) => (
          <li key={w.id}>
            <div>
              <b lang="es-MX">{w.es}</b>
              <span>{w.gloss_en}</span>
              {w.heard_in && <span class="slip-heard">{t('exercise.heard_in')} <span lang="es-MX">{w.heard_in}</span>{w.heard_en ? ` (${w.heard_en})` : ''}</span>}
            </div>
            <span onClickCapture={() => { tapped.current = true; }}>
              <PlayButton key={i === now ? 'auto' : 'wait'} text={w.audio} autoPlay={i === now ? 1 : 0} onEnded={() => ended(i)} />
            </span>
          </li>
        ))}
      </ul>
      {first && words[0] && <CarrierNote text={words[0].audio} brief />}
      <Foot>
        <button type="button" class="btn btn-primary" onClick={() => void next()}>{t('common.continue')}</button>
      </Foot>
    </>
  );
}
