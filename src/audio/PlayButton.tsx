/**
 * A play control for one Spanish string. A string without a clip shows its "no audio yet" note (or nothing when
 * `quiet`); a `{name}` string is never voiced and shows nothing. `autoPlay` plays the clip that many times once
 * mounted, only after the session's first tap unlocked audio (SPE-05); voices rotate between plays (LIS-25), with
 * `gapMs` of silence between them. A tap on the button takes over: the automatic plays stop, the tapped clip plays
 * once, and `onEnded` is reported once, by whichever finished the playing.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { PlaybackRate } from '../app/prefs';
import { t } from '../copy';
import { loadManifest, manifest } from './load';
import { audioStatus, chooseClip } from './manifest';
import { canPlayOpus, isUnlocked, playText, playing, stopAudio, unlockAudio } from './player';
import { playRepeated } from './repeat';

export interface PlayButtonProps {
  text: string;
  voice?: string | undefined;
  rotation?: number | undefined;
  /** Forced rate: 1 where slow-down is off */
  rate?: PlaybackRate | undefined;
  autoPlay?: number | undefined;
  /** Silence between automatic plays, in ms (a new word's two plays, so they sound like two) */
  gapMs?: number | undefined;
  /** No note when the clip is missing (prequestion options are voiced only when a clip happens to exist) */
  quiet?: boolean | undefined;
  label?: string | undefined;
  /** The name a screen reader says, where several buttons on a screen show the same words ("Hear answer 2") */
  name?: string | undefined;
  /** Only the sign, with the text to play as its name: beside the text it plays, in a tight row */
  compact?: boolean | undefined;
  onEnded?: (() => void) | undefined;
}

export function PlayButton(p: PlayButtonProps) {
  const m = manifest.value;
  const [played, setPlayed] = useState(false);
  const alive = useRef(true);
  const tapped = useRef(false);
  const status = m === undefined ? 'loading' : audioStatus(m, p.text);

  useEffect(() => {
    void loadManifest();
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    const times = p.autoPlay ?? 0;
    if (status !== 'clip' || times <= 0 || !isUnlocked()) return;
    let cancelled = false;
    let running = true;
    tapped.current = false;
    void (async () => {
      await playRepeated(
        times,
        (i) => playText(p.text, { voice: p.voice, rotation: (p.rotation ?? 0) + i, rate: p.rate }),
        (ms) => new Promise((r) => setTimeout(r, ms)),
        p.gapMs ?? 0,
        () => cancelled || tapped.current,
      );
      running = false;
      // After a tap, the tap's own handler reports the end, so it is reported once.
      if (!cancelled && !tapped.current && alive.current) {
        setPlayed(true);
        p.onEnded?.();
      }
    })();
    return () => {
      cancelled = true;
      if (running) stopAudio();
    };
  }, [status, p.text]);

  if (status === 'unvoiced' || status === 'loading') return null;
  if (status === 'missing') return p.quiet ? null : <span class="note">{t('content.no_audio_yet')}</span>;
  if (!canPlayOpus()) return p.quiet ? null : <span class="note">{t('audio.unsupported')}</span>;
  const key = m ? chooseClip(m, p.text, { voice: p.voice, rotation: p.rotation }) : null;
  const active = key !== null && playing.value === key;
  const onClick = async () => {
    tapped.current = true;
    unlockAudio();
    const r = await playText(p.text, { voice: p.voice, rotation: p.rotation, rate: p.rate });
    if (!alive.current) return;
    setPlayed(true);
    if (r === 'played') p.onEnded?.();
  };
  return (
    <button type="button" class={`btn btn-play${active ? ' is-playing' : ''}`} aria-label={p.name} onClick={() => void onClick()}>
      <span aria-hidden="true">{'▶'}</span>{p.compact
        ? <span class="visually-hidden">{t('audio.play_named', { word: p.text })}</span>
        : <> {p.label ?? (played ? t('common.replay') : t('common.play'))}</>}
    </button>
  );
}
