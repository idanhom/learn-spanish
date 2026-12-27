/**
 * Clip lookup (app-architecture "Audio, recorder and voices", LIS-25). `texts[key]` gives clip keys. Prefer the
 * clip whose `voice` is the speaker's cast voice (`v-learner` for learner lines, model answers and scripted
 * support); otherwise rotate by the number of earlier review events of the item, modulo the clip count. No clip:
 * the text shows with "no audio yet". A string with `{name}` plays its clip with the default name (open item 18a),
 * also once the screen has filled the learner's own name in; a string with any other slot is never voiced and shows
 * no note. Never throws (pure).
 */
import { LEARNER_NAME_DEFAULT } from '../config';
import type { AppEvent } from '../store/events';
import { audioKey, withDefaultName } from './keys';
import { carrierOf, citedDisplay, phraseOf, phraseTable } from './phrases';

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
  /** The learner's name, set at run time and never in the file: a line that holds it plays its default-name clip */
  name?: string | undefined;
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
 * The clips that speak `text`: those of the phrase it is heard in when that is voiced (S47: a named word plays in
 * the carrier), else the text's own clips.
 */
function clipsFor(m: AudioManifest, text: string): readonly string[] | undefined {
  const key = audioKey(withDefaultName(text));
  const phrase = phraseOf(m, key);
  const viaPhrase = phrase === undefined ? undefined : m.texts[audioKey(phrase)];
  if (viaPhrase?.length) return viaPhrase;
  return m.texts[key]?.length ? m.texts[key] : viaDefaultName(m, key);
}

const LETTER = /[\p{L}\p{N}]/u;

/**
 * A line with the learner's name is voiced once, with the default name (open item 18a). When the screen has filled
 * another name in and that text has no clip of its own, the clip of the same line with the default name speaks it.
 * Only the name standing as a whole word is exchanged, and a line with its own clip never comes here.
 */
function viaDefaultName(m: AudioManifest, key: string): readonly string[] | undefined {
  const name = m.name?.trim();
  if (!name || name === LEARNER_NAME_DEFAULT) return undefined;
  let out = '';
  let from = 0;
  let found = false;
  for (let i = key.indexOf(name); i >= 0; i = key.indexOf(name, from)) {
    const before = key[i - 1];
    const after = key[i + name.length];
    const whole = !(before && LETTER.test(before)) && !(after && LETTER.test(after));
    out += key.slice(from, i) + (whole ? LEARNER_NAME_DEFAULT : name);
    found ||= whole;
    from = i + name.length;
  }
  if (!found) return undefined;
  const keys = m.texts[audioKey(out + key.slice(from))];
  return keys?.length ? keys : undefined;
}

/**
 * True when the clip of this text says the default name where the learner's own name stands on screen, so the
 * button can say so ("The voice says Sam").
 */
export function saysDefaultName(m: AudioManifest | null | undefined, text: string): boolean {
  const name = m?.name?.trim();
  if (!m || !name || name === LEARNER_NAME_DEFAULT) return false;
  if (text.includes('{name}')) return Boolean(m.texts[audioKey(withDefaultName(text))]?.length);
  const key = audioKey(text);
  return !m.texts[key]?.length && phraseOf(m, key) === undefined && viaDefaultName(m, key) !== undefined;
}

/** Any slot other than the learner's name: such a string is a pattern or a frame and is never voiced. */
export const hasSlot = (text: string): boolean => text.split('{name}').join('').includes('{');

/**
 * The phrase the learner hears in place of `text`, to show as "Heard in" beside the written form. Undefined when
 * the text plays as itself. A carrier phrase is shown with its word marked (`citedDisplay`).
 */
export function heardIn(m: AudioManifest | null | undefined, text: string, names: readonly string[] = []): string | undefined {
  if (!m || text.includes('{')) return undefined;
  const phrase = phraseOf(m, text);
  if (phrase === undefined || !m.texts[audioKey(phrase)]?.length) return undefined;
  if (m.carrier !== undefined && phrase === carrierOf(m.carrier, text)) return citedDisplay(m.carrier, text, names);
  return phrase;
}

/** True when `text` plays inside the drills' carrier frame (the drill then says so once). */
export function usesCarrier(m: AudioManifest | null | undefined, text: string): boolean {
  if (m?.carrier === undefined || text.includes('{')) return false;
  const phrase = phraseOf(m, text);
  return phrase !== undefined && phrase === carrierOf(m.carrier, text) && Boolean(m.texts[audioKey(phrase)]?.length);
}

export function audioStatus(m: AudioManifest | null | undefined, text: string): AudioStatus {
  if (hasSlot(text)) return 'unvoiced';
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
  if (hasSlot(text)) return null;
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
  const t = phraseTable(table ?? (m.phrases || m.carrier !== undefined ? { phrases: m.phrases, carrier: m.carrier } : undefined));
  if (Object.keys(t.phrases).length) slim.phrases = t.phrases;
  if (t.carrier !== undefined) slim.carrier = t.carrier;
  return slim;
}
