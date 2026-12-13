/**
 * Clip lookup (app-architecture "Audio, recorder and voices", LIS-25). `texts[key]` gives clip keys. Prefer the
 * clip whose `voice` is the speaker's cast voice (`v-learner` for learner lines, model answers and scripted
 * support); otherwise rotate by the number of earlier review events of the item, modulo the clip count. No clip:
 * the text shows with "no audio yet"; a string with `{name}` is never voiced and shows no note. Never throws (pure).
 */
import type { AppEvent } from '../store/events';
import { audioKey } from './keys';

export interface ClipInfo {
  voice: string;
  ms: number;
  /** `[token, startMs, endMs]`, when the generator wrote word timings (later, audio.md) */
  words?: [string, number, number][];
}

/** The parts of content/audio-manifest.json the app reads (the build keeps only these, see vite.config.ts). */
export interface AudioManifest {
  texts: Record<string, string[]>;
  clips: Record<string, ClipInfo>;
}

export const LEARNER_VOICE = 'v-learner';

/** The cast voice of a speaker id (`learner` and model answers use `v-learner`); undefined for a narrator or no one. */
export function voiceOf(cast: readonly { id: string; voice: string }[], speaker: string | undefined): string | undefined {
  if (speaker === 'learner') return LEARNER_VOICE;
  return speaker ? cast.find((c) => c.id === speaker)?.voice : undefined;
}

export interface ClipChoice {
  /** Speaker's cast voice, preferred when a clip in it exists */
  voice?: string | undefined;
  /** Earlier reviews of the item (LIS-25) */
  rotation?: number | undefined;
}

export type AudioStatus = 'clip' | 'missing' | 'unvoiced';

export function audioStatus(m: AudioManifest | null | undefined, text: string): AudioStatus {
  if (text.includes('{')) return 'unvoiced';
  return m?.texts[audioKey(text)]?.length ? 'clip' : 'missing';
}

const pick = (keys: readonly string[], n: number): string | undefined => keys[((n % keys.length) + keys.length) % keys.length];

/** The clip key to play for `text`, or null when none exists. */
export function chooseClip(m: AudioManifest, text: string, o: ClipChoice = {}): string | null {
  if (text.includes('{')) return null;
  const keys = m.texts[audioKey(text)];
  if (!keys?.length) return null;
  const n = o.rotation ?? 0;
  if (o.voice) {
    const own = keys.filter((k) => m.clips[k]?.voice === o.voice);
    if (own.length) return pick(own, n) ?? null;
  }
  return pick(keys, n) ?? null;
}

/**
 * How long playback of a clip may take before the player stops waiting for its `ended` event: the clip's length at
 * the rate in use plus a grace period, or the fallback when the length is unknown (config PLAY_GRACE_MS).
 */
export function playDeadline(ms: number | undefined, rate: number, grace: number, fallback: number): number {
  if (!ms || ms <= 0 || !(rate > 0)) return fallback;
  return Math.ceil(ms / rate) + grace;
}

/** Clip URL relative to the app base (`import.meta.env.BASE_URL`): files live at public/audio/<key>.webm. */
export const clipUrl = (key: string, base: string): string => `${base}audio/${key}.webm`;

/** Earlier review events per item id and per target, for voice rotation (LIS-25). */
export function reviewCounts(events: readonly AppEvent[]): Map<string, number> {
  const out = new Map<string, number>();
  const bump = (k: string) => out.set(k, (out.get(k) ?? 0) + 1);
  for (const e of events) {
    if (e.type !== 'review') continue;
    bump(e.item);
    for (const t of e.targets) if (t !== e.item) bump(t);
  }
  return out;
}

/** Keep only what playback needs from a full manifest (used by the build plugin; also accepts a slim one). */
export function slimManifest(raw: unknown): AudioManifest {
  const m = (raw ?? {}) as { texts?: Record<string, string[]>; clips?: Record<string, Partial<ClipInfo>> };
  const clips: Record<string, ClipInfo> = {};
  for (const [k, c] of Object.entries(m.clips ?? {})) {
    const out: ClipInfo = { voice: String(c.voice ?? ''), ms: Number(c.ms ?? 0) };
    if (Array.isArray(c.words)) out.words = c.words;
    clips[k] = out;
  }
  return { texts: m.texts ?? {}, clips };
}
