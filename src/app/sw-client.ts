/**
 * Page side of the service worker (app-architecture "Service worker", ARC-03, ARC-04). Registers only in the
 * production build, scope `/learn-spanish/`, and calls `registration.update()` at start. A new worker waits: the
 * `updateReady` signal turns true and the "Update ready" control shows on between-exercise surfaces only (Today and
 * the session summary). A tap sends SKIP_WAITING, then one reload on `controllerchange`; nothing reloads on its
 * own, and a cold start activates the waiting worker otherwise.
 *
 * The first visit loads unit packs and clips before the worker controls the page, so once a worker is active the
 * page asks it (CACHE_URLS) to cache the unit packs, clips and images already loaded; the worker keeps only those
 * it caches on demand anyway, never the shell twice.
 */
import { signal } from '@preact/signals';

export const updateReady = signal(false);

let waiting: ServiceWorker | null = null;
let requested = false;

const base = (): string => import.meta.env.BASE_URL;

function loadedUrls(): string[] {
  const root = new URL(base(), location.href).href;
  const names = performance.getEntriesByType('resource').map((e) => e.name);
  return [...new Set(names.filter((n) => n.startsWith(root) && /\/(assets|audio|img\/openmoji)\//.test(n)))];
}

function watch(reg: ServiceWorkerRegistration): void {
  const check = () => {
    // Only an update counts: the very first worker has no page controlled by an older build.
    if (reg.waiting && navigator.serviceWorker.controller) {
      waiting = reg.waiting;
      updateReady.value = true;
    }
  };
  check();
  reg.addEventListener('updatefound', () => {
    const w = reg.installing;
    w?.addEventListener('statechange', () => {
      if (w.state === 'installed') check();
    });
  });
}

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  sw.addEventListener('controllerchange', () => {
    if (!requested) return;
    requested = false;
    location.reload();
  });
  sw.register(`${base()}sw.js`, { scope: base() }).then((reg) => {
    watch(reg);
    reg.update().catch(() => undefined);
    void sw.ready.then((r) => r.active?.postMessage({ type: 'CACHE_URLS', urls: loadedUrls() }));
  }).catch(() => undefined);
}

/** Debug and verify-browser: ask the server for a newer worker now. */
export async function checkForUpdate(): Promise<boolean> {
  const reg = await navigator.serviceWorker?.getRegistration(base());
  if (!reg) return false;
  await reg.update().catch(() => undefined);
  return true;
}

/** The learner's tap on "Update ready": activate the waiting worker, then reload once it controls the page. */
export function applyUpdate(): void {
  if (!waiting) return;
  requested = true;
  waiting.postMessage({ type: 'SKIP_WAITING' });
}

/** Ask the worker to cache these same-origin URLs in the background (a unit's clips and images). */
export function cacheUrls(urls: readonly string[]): void {
  navigator.serviceWorker?.controller?.postMessage({ type: 'CACHE_URLS', urls: [...urls] });
}
