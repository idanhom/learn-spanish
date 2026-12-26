/**
 * UI preferences in the one localStorage key `learn-spanish-prefs` (ARC-05): theme, caption default, playback rate,
 * game-layer switches and the last tab, under 4 KiB. Never learner data. Storage can be missing or throw (private
 * windows, blocked site data), so every read and write is guarded and the app works without it.
 */
import { PREFS_KEY, PREFS_MAX_BYTES } from '../config';

export type ThemeMode = 'system' | 'light' | 'dark';
export type PlaybackRate = 1 | 0.85 | 0.75;

export interface Prefs {
  theme?: ThemeMode;
  rate?: PlaybackRate;
  captions?: boolean;
  tab?: string;
  /** Game-layer switches (MOT-26): each hides one element, with no effect on content or scheduling */
  game?: { ring?: boolean; celebrations?: boolean; stamps?: boolean };
  /** When the iOS tab notice was last shown (ARC-09, at most weekly) */
  iosNotice?: number;
  /** The fresh-start offer the learner closed, as `<day>:<reason>` (MOT-09) */
  freshClosed?: string;
  /** The first-launch welcome's button was tapped (`#/welcome`, S32) */
  welcomed?: boolean;
  /** How the learner answered the setup offers at a session's end (S32) */
  offers?: { time?: { dismissed?: number; last?: number; done?: boolean }; moments?: { dismissed?: number; last?: number; done?: boolean } };
  /** When the backup offer at a session's end was last answered with "Not now" (S73) */
  backupLater?: number;
  /** Feedback style (VOI-20): Warm is the default; Brief shows the form and its audio only */
  feedback?: 'warm' | 'brief';
}

export function readPrefs(): Prefs {
  try {
    const raw = globalThis.localStorage?.getItem(PREFS_KEY);
    const v: unknown = raw ? JSON.parse(raw) : {};
    return typeof v === 'object' && v !== null ? (v as Prefs) : {};
  } catch {
    return {};
  }
}

export function writePrefs(patch: Prefs): void {
  try {
    const next = JSON.stringify({ ...readPrefs(), ...patch });
    if (next.length > PREFS_MAX_BYTES) return;
    globalThis.localStorage?.setItem(PREFS_KEY, next);
  } catch {
    // preferences are a convenience: without storage they last for this page only
  }
}
