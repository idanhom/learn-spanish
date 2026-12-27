/**
 * Playback (SPE-05, SPE-06, SPE-27, LIS-21). One shared HTMLAudioElement, unlocked by the first tap of the session:
 * nothing plays before `unlockAudio()` ran inside a user gesture. Clips are fetched from the app's own origin,
 * turned into blobs and played from object URLs, so the service worker serves them whole. Rate 1.0 by default;
 * 0.85 and 0.75 on the learner's request with `preservesPitch` (prefixed fallbacks; the control hides when none
 * exists). Callers pass `rate: 1` where slow-down is off (scored listening, checks).
 */
import { signal } from '@preact/signals';
import { readPrefs, writePrefs, type PlaybackRate } from '../app/prefs';
import { PLAY_FALLBACK_MS, PLAY_GRACE_MS } from '../config';
import { loadManifest } from './load';
import { chooseClip, clipUrl, hasSlot, playDeadline, playedClip, type ClipChoice, type PlayedClip } from './manifest';

export const RATES: readonly PlaybackRate[] = [1, 0.85, 0.75];
const saved = readPrefs().rate;
/** The learner's chosen rate (a UI preference, ARC-05). */
export const rate = signal<PlaybackRate>(saved && RATES.includes(saved) ? saved : 1);
/** Key of the clip playing now, for button states. */
export const playing = signal<string | null>(null);

export function setRate(r: PlaybackRate): void {
  rate.value = r;
  writePrefs({ rate: r });
}

type PitchAudio = HTMLAudioElement & { webkitPreservesPitch?: boolean; mozPreservesPitch?: boolean };
type SessionNavigator = Navigator & { audioSession?: { type: string } };

let el: PitchAudio | null = null;
let unlocked = false;
let token = 0;
/**
 * Ends the play in progress as `stopped`. A new `src` drops the old clip's queued `pause` event, so a replaced play
 * would otherwise wait for the new clip's end and report `played` (one tap heard twice, live-test 2026-12-14).
 */
let cancelCurrent: (() => void) | null = null;
const urls = new Map<string, string>();
const URL_CACHE = 48;
/** The last plays, for the debug hook: which clip and voice played for which text (a walk can prove a line's voice). */
const played: PlayedClip[] = [];
const PLAYED_KEPT = 200;
export const playedClips = (): PlayedClip[] => [...played];

function element(): PitchAudio {
  el ??= new Audio() as PitchAudio;
  return el;
}

/** SPE-06: `playback` for lessons, `play-and-record` while the microphone is open (the recorder sets it). */
export function setAudioSession(type: 'playback' | 'play-and-record' | 'auto'): void {
  const s = typeof navigator === 'undefined' ? undefined : (navigator as SessionNavigator).audioSession;
  if (s) s.type = type;
}

export function canPlayOpus(): boolean {
  return typeof document !== 'undefined' && element().canPlayType('audio/webm; codecs="opus"') !== '';
}

/** Slow-down needs pitch kept; without any preservesPitch property the rate control is hidden. */
export function pitchSupported(): boolean {
  const a = element();
  return 'preservesPitch' in a || 'webkitPreservesPitch' in a || 'mozPreservesPitch' in a;
}

/** 50 ms of silence as a WAV blob URL (CSP allows blob: media, not data:). */
function silence(): string {
  const n = 400;
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  str(36, 'data');
  v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

/** Call inside a tap (SPE-05): the first tap of the session unlocks the shared element. */
export function unlockAudio(): void {
  if (unlocked || typeof document === 'undefined') return;
  unlocked = true;
  const a = element();
  setAudioSession('playback');
  a.src = silence();
  a.play().catch(() => undefined);
}

export const isUnlocked = (): boolean => unlocked;

async function objectUrl(key: string): Promise<string> {
  const hit = urls.get(key);
  if (hit) return hit;
  const res = await fetch(clipUrl(key, import.meta.env.BASE_URL));
  if (!res.ok) throw new Error(`clip ${key}: ${res.status}`);
  const url = URL.createObjectURL(await res.blob());
  urls.set(key, url);
  if (urls.size > URL_CACHE) {
    const [oldest, u] = urls.entries().next().value as [string, string];
    urls.delete(oldest);
    URL.revokeObjectURL(u);
  }
  return url;
}

export type PlayResult = 'played' | 'stopped' | 'locked' | 'missing' | 'unvoiced' | 'unsupported' | 'error';

export interface PlayOptions extends ClipChoice {
  /** Forced rate (1 where slow-down is off); default the learner's rate */
  rate?: PlaybackRate | undefined;
}

export function stopAudio(): void {
  token += 1;
  cancelCurrent?.();
  el?.pause();
  playing.value = null;
}

/** Play the clip for `text`; resolves when it ends or is stopped. Never throws. */
export async function playText(text: string, o: PlayOptions = {}): Promise<PlayResult> {
  if (hasSlot(text)) return 'unvoiced';
  if (!unlocked) return 'locked';
  const mine = ++token;
  cancelCurrent?.();
  // A clip never plays over an on-device read-out of typed text.
  globalThis.speechSynthesis?.cancel();
  const m = await loadManifest();
  const key = m ? chooseClip(m, text, o) : null;
  if (!key) return 'missing';
  if (m) {
    played.push(playedClip(m, text, key, o.voice));
    if (played.length > PLAYED_KEPT) played.shift();
  }
  if (!canPlayOpus()) return 'unsupported';
  try {
    const url = await objectUrl(key);
    if (mine !== token) return 'stopped';
    const a = element();
    a.pause();
    a.src = url;
    const r = o.rate ?? rate.value;
    a.defaultPlaybackRate = r;
    a.playbackRate = r;
    a.preservesPitch = true;
    a.webkitPreservesPitch = true;
    a.mozPreservesPitch = true;
    setAudioSession('playback');
    playing.value = key;
    const deadline = playDeadline(m?.clips[key]?.ms, r, PLAY_GRACE_MS, PLAY_FALLBACK_MS);
    const res = await new Promise<PlayResult>((resolve) => {
      let settled = false;
      const finish = (res: PlayResult) => {
        if (settled) return;
        settled = true;
        if (cancelCurrent === cancel) cancelCurrent = null;
        clearTimeout(timer);
        a.removeEventListener('ended', onEnd);
        a.removeEventListener('pause', onPause);
        a.removeEventListener('error', onErr);
        resolve(res);
      };
      const onEnd = () => finish('played');
      // A clip that reaches its end fires `pause` before `ended`.
      const onPause = () => finish(a.ended ? 'played' : 'stopped');
      const onErr = () => finish('error');
      const cancel = () => finish('stopped');
      cancelCurrent = cancel;
      // Watchdog: a `play()` that never settles or an `ended` that never fires must not hold a sequence forever.
      const timer = setTimeout(() => {
        const nearEnd = Number.isFinite(a.duration) && a.currentTime >= a.duration - 0.25;
        finish(a.ended || nearEnd ? 'played' : 'error');
        if (mine === token) a.pause();
      }, deadline);
      a.addEventListener('ended', onEnd);
      a.addEventListener('pause', onPause);
      a.addEventListener('error', onErr);
      a.play().catch(() => finish('error'));
    });
    if (mine === token) playing.value = null;
    return res;
  } catch {
    if (mine === token) playing.value = null;
    return 'error';
  }
}
