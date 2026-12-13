/**
 * Start-up housekeeping after first paint: drop import snapshots past their 7 days (ARC-12), and in the installed
 * app (display mode standalone) ask for persistent storage inside the first tap of the launch (ARC-07), never on
 * load. Expired recordings are pruned by the recorder chunk (SPE-17).
 */
import { effect } from '@preact/signals';
import { isStandalone } from '../backup/IosNotice';
import { pruneSnapshots } from '../store/admin';
import { requestPersistence } from '../store/persist';
import { clock, store } from './state';

export function startHousekeeping(): void {
  let done = false;
  effect(() => {
    const s = store.value;
    if (!s || done) return;
    done = true;
    void pruneSnapshots(s, clock.now()).catch(() => undefined);
  });
  if (!isStandalone()) return;
  const onTap = () => {
    const s = store.value;
    if (!s) return; // the store is not open yet: wait for a later tap
    window.removeEventListener('pointerdown', onTap, true);
    void s.getMeta('persist').then((m) => {
      if (m?.result !== true) void requestPersistence(s, clock.now());
    });
  };
  window.addEventListener('pointerdown', onTap, true);
}
