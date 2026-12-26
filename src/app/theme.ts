/**
 * Light and dark themes (ARC-28): the system setting by default, with a manual switch kept in the preferences.
 * `data-theme` on <html> overrides `prefers-color-scheme`; the CSS tokens in styles.css hold both palettes.
 */
import { signal } from '@preact/signals';
import { readPrefs, writePrefs, type ThemeMode } from './prefs';

const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

const saved = readPrefs().theme;
export const themeMode = signal<ThemeMode>(saved && MODES.includes(saved) ? saved : 'system');

/** The header's colour in each theme (`--surface` in styles.css): the browser bar takes it. */
const BAR = { light: '#ffffff', dark: '#1d232a' } as const;

export function applyTheme(mode: ThemeMode = themeMode.value): void {
  const root = document.documentElement;
  if (mode === 'system') delete root.dataset.theme;
  else root.dataset.theme = mode;
  // index.html holds one `theme-color` per colour scheme; a manual theme sets both to its own colour.
  for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    m.content = BAR[mode === 'system' ? (m.media.includes('dark') ? 'dark' : 'light') : mode];
  }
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
