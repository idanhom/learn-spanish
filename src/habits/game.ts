/**
 * Game-layer switches (MOT-26, MOT-27): the weekly ring, celebrations and can-do stamps each hide on their own, in
 * at most 2 taps (Me, then Settings), with no effect on content, unlocking or scheduling. They are UI preferences in
 * `learn-spanish-prefs`, not learner data. The app plays no reward sounds, so there is no sound switch.
 */
import { signal } from '@preact/signals';
import { readPrefs, writePrefs } from '../app/prefs';

export type GameElement = 'ring' | 'celebrations' | 'stamps';
export const GAME_ELEMENTS: readonly GameElement[] = ['ring', 'celebrations', 'stamps'];

function load(): Record<GameElement, boolean> {
  const g = readPrefs().game ?? {};
  return { ring: g.ring !== false, celebrations: g.celebrations !== false, stamps: g.stamps !== false };
}

export const gameLayer = signal<Record<GameElement, boolean>>(load());

export function setGame(el: GameElement, on: boolean): void {
  const next = { ...gameLayer.value, [el]: on };
  gameLayer.value = next;
  writePrefs({ game: next });
}
