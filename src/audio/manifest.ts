/**
 * Clip lookup (app-architecture "Audio, recorder and voices", LIS-25). `texts[key]` gives clip keys. Prefer the
 * clip whose `voice` is the speaker's cast voice (`v-learner` for learner lines, model answers and scripted
 * support); otherwise rotate by the number of earlier review events of the item, modulo the clip count. No clip:
 * the text shows with "no audio yet"; a string with `{name}` is never voiced and shows no note. Never throws (pure).
 */
import type { AppEvent } from '../store/events';
import { audioKey } from './keys';
import { carrierOf, citedDisplay, phraseTable } from './phrases';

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
  /** content/audio-phrases.json: a short text to the phrase it is heard in (src/audio/phrases.ts) */
  phrases?: Record<string, string>;
  /** The sound drills' frame, with `{}` for the word */
  carrier?: string;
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

/**
 * The clips that speak `text`: those of its phrase when the table has one and the phrase is voiced (S34, S37: a
 * short text is heard inside a phrase), else the text's own clips. So a table entry changes nothing until its
 * phrase has audio.
 */
function clipsFor(m: AudioManifest, text: string): readonly string[] | undefined {
  const key = audioKey(text);
  const phrase = m.phrases?.[key];
  const viaPhrase = phrase === undefined ? undefined : m.texts[audioKey(phrase)];
  return viaPhrase?.length ? viaPhrase : m.texts[key];
}

/**
 * The phrase the learner hears in place of `text`, to show as "Heard in" beside the written form. Undefined when
 * the text plays as itself. A carrier phrase is shown with its word marked (`citedDisplay`).
 */
export function heardIn(m: AudioManifest | null | undefined, text: string, names: readonly string[] = []): string | undefined {
  if (!m?.phrases || text.includes('{')) return undefined;
  const phrase = m.phrases[audioKey(text)];
  if (phrase === undefined || !m.texts[audioKey(phrase)]?.length) return undefined;
  if (m.carrier !== undefined && phrase === carrierOf(m.carrier, text)) return citedDisplay(m.carrier, text, names);
  return phrase;
}

/** True when `text` plays inside the drills' carrier frame (the drill then says so once). */
export function usesCarrier(m: AudioManifest | null | undefined, text: string): boolean {
  if (!m?.phrases || m.carrier === undefined || text.includes('{')) return false;
  const phrase = m.phrases[audioKey(text)];
  return phrase !== undefined && phrase === carrierOf(m.carrier, text) && Boolean(m.texts[audioKey(phrase)]?.length);
}

export function audioStatus(m: AudioManifest | null | undefined, text: string): AudioStatus {
  if (text.includes('{')) return 'unvoiced';
  return m && clipsFor(m, text)?.length ? 'clip' : 'missing';
}

const pick = (keys: readonly string[], n: number): string | undefined => keys[((n % keys.length) + keys.length) % keys.length];

/** One play, for the debug hook: the clip that played for a text, its voice and the voice that was asked for. */
export interface PlayedClip {
  text: string;
  key: string;
  voice: string;
  /** The speaker's voice the caller asked for, when it asked for one */
  wanted?: string;
  /** False when a voice was asked for and another one played (its clip does not exist yet) */
  own: boolean;
}

export function playedClip(m: AudioManifest, text: string, key: string, wanted: string | undefined): PlayedClip {
  const voice = m.clips[key]?.voice ?? '';
  return wanted === undefined ? { text: audioKey(text), key, voice, own: true } : { text: audioKey(text), key, voice, wanted, own: voice === wanted };
}

/** The clip key to play for `text`, or null when none exists. */
export function chooseClip(m: AudioManifest, text: string, o: ClipChoice = {}): string | null {
  if (text.includes('{')) return null;
  const keys = clipsFor(m, text);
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
export function slimManifest(raw: unknown, table?: unknown): AudioManifest {
  const m = (raw ?? {}) as { texts?: Record<string, string[]>; clips?: Record<string, Partial<ClipInfo>>; phrases?: unknown; carrier?: unknown };
  const clips: Record<string, ClipInfo> = {};
  for (const [k, c] of Object.entries(m.clips ?? {})) {
    const out: ClipInfo = { voice: String(c.voice ?? ''), ms: Number(c.ms ?? 0) };
    if (Array.isArray(c.words)) out.words = c.words;
    clips[k] = out;
  }
  const slim: AudioManifest = { texts: m.texts ?? {}, clips };
  // The phrase table: passed beside a full manifest, or already inside a slim one.
  const t = phraseTable(table ?? (m.phrases ? { phrases: m.phrases, carrier: m.carrier } : undefined));
  if (Object.keys(t.phrases).length) slim.phrases = t.phrases;
  if (t.carrier !== undefined && slim.phrases) slim.carrier = t.carrier;
  return slim;
}
