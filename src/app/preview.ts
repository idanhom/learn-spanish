/**
 * The preview (S51): every unit, scene, episode and check is open, to look around. It runs on a database of its own,
 * so nothing done in it reaches the learner's log. The flag lives in sessionStorage: a reload keeps the preview, and
 * closing the tab ends it, so nobody studies in it for days by mistake. A new preview starts empty.
 */
import { signal } from '@preact/signals';
import { PREVIEW_KEY } from '../config';

function read(): string | null {
  try {
    return globalThis.sessionStorage?.getItem(PREVIEW_KEY) ?? null;
  } catch {
    return null;
  }
}

export const preview = signal<boolean>(read() !== null);

/** Set or clear the flag. The store is chosen when the page loads, so the caller reloads the page. */
export function setPreview(on: boolean): void {
  try {
    if (on) sessionStorage.setItem(PREVIEW_KEY, 'new');
    else sessionStorage.removeItem(PREVIEW_KEY);
  } catch {
    // storage blocked: there is no preview
  }
}

/** True once per preview, when its log still has to be emptied. */
export const isNewPreview = (): boolean => read() === 'new';
export function markPreviewStarted(): void {
  sessionStorage.setItem(PREVIEW_KEY, 'on');
}

export function switchPreview(on: boolean): void {
  setPreview(on);
  history.replaceState(null, '', `${location.pathname}${location.search}${on ? '#/path' : '#/today'}`);
  location.reload();
}
