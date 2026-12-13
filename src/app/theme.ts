/**
 * Light and dark themes (ARC-28): the system setting by default, with a manual switch kept in the preferences.
 * `data-theme` on <html> overrides `prefers-color-scheme`; the CSS tokens in styles.css hold both palettes.
 */
import { signal } from '@preact/signals';
import { readPrefs, writePrefs, type ThemeMode } from './prefs';

const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

const saved = readPrefs().theme;
export const themeMode = signal<ThemeMode>(saved && MODES.includes(saved) ? saved : 'system');

export function applyTheme(mode: ThemeMode = themeMode.value): void {
  const root = document.documentElement;
  if (mode === 'system') delete root.dataset.theme;
  else root.dataset.theme = mode;
}

export function setTheme(mode: ThemeMode): void {
  themeMode.value = mode;
  writePrefs({ theme: mode });
  applyTheme(mode);
}

/** System, then light, then dark. */
export function nextTheme(mode: ThemeMode): ThemeMode {
  return MODES[(MODES.indexOf(mode) + 1) % MODES.length] as ThemeMode;
}
