/**
 * learn-spanish service worker (app-architecture "Service worker", ARC-03, ARC-04). This file is a template:
 * scripts/inject-sw.mjs replaces the three quoted placeholders in dist/sw.js at build time. Scope /learn-spanish/.
 *
 * - install: fill this build's shell cache; never skipWaiting (the page asks, ARC-03).
 * - activate: drop older shell caches and unit packs of other builds, then claim the clients. IndexedDB is never
 *   touched.
 * - fetch, same-origin GET inside the scope only: navigations get the cached index.html (query ignored, so
 *   ?debug=1 works offline), network as fallback; shell files cache-first; unit packs cache-first in the units
 *   cache, else network and store; audio/ and img/openmoji/ cache-first in the media cache, else network and
 *   store 200 responses. Audio and models are never precached (ARC-04). Other origins are never handled.
 * - messages: SKIP_WAITING after the learner taps "Update ready"; CACHE_URLS caches a list in the background.
 */
const BUILD_ID = '__BUILD_ID__';
const SHELL = '__SHELL__';
const UNITS = '__UNITS__';

const SHELL_CACHE = `learn-spanish-shell-${BUILD_ID}`;
const UNITS_CACHE = 'learn-spanish-units';
const MEDIA_CACHE = 'learn-spanish-media';
const SCOPE = new URL(self.registration.scope);
const abs = (p) => new URL(p, SCOPE).href;
const SHELL_URLS = new Set(SHELL.map(abs));
const UNIT_URLS = new Set(UNITS.map(abs));
const INDEX = abs('index.html');
const MEDIA_PATHS = [`${SCOPE.pathname}audio/`, `${SCOPE.pathname}img/openmoji/`];

const plain = (url) => `${url.origin}${url.pathname}`;
const inScope = (url) => url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname);
const isMedia = (url) => MEDIA_PATHS.some((p) => url.pathname.startsWith(p));

/** The cache a same-origin URL belongs in, or null when the worker leaves it to the network. */
function cacheFor(url) {
  const href = plain(url);
  if (SHELL_URLS.has(href)) return SHELL_CACHE;
  if (UNIT_URLS.has(href)) return UNITS_CACHE;
  if (isMedia(url)) return MEDIA_CACHE;
  return null;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll([...SHELL_URLS].map((u) => new Request(u, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('learn-spanish-shell-') && key !== SHELL_CACHE) await caches.delete(key);
    }
    const units = await caches.open(UNITS_CACHE);
    for (const req of await units.keys()) {
      if (!UNIT_URLS.has(plain(new URL(req.url)))) await units.delete(req);
    }
    await self.clients.claim();
  })());
});

async function cacheFirst(request, name, event) {
  const cache = await caches.open(name);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (name !== SHELL_CACHE && res.status === 200) event.waitUntil(cache.put(plain(new URL(request.url)), res.clone()));
  return res;
}

async function navigate(request) {
  const hit = await caches.match(INDEX, { cacheName: SHELL_CACHE, ignoreSearch: true });
  if (hit) return hit;
  return fetch(request);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!inScope(url)) return;
  if (request.mode === 'navigate') {
    if (url.pathname === SCOPE.pathname || plain(url) === INDEX) event.respondWith(navigate(request));
    return;
  }
  const name = cacheFor(url);
  if (name) event.respondWith(cacheFirst(request, name, event));
});

/** Cache a list of same-origin URLs in the background (a unit's clips and images, the packs a page loaded). */
async function cacheUrls(urls) {
  const todo = urls.map((u) => new URL(u, SCOPE)).filter((u) => inScope(u) && cacheFor(u) && cacheFor(u) !== SHELL_CACHE);
  const work = async () => {
    for (let u = todo.shift(); u; u = todo.shift()) {
      const cache = await caches.open(cacheFor(u));
      if (await cache.match(plain(u))) continue;
      try {
        const res = await fetch(plain(u));
        if (res.status === 200) await cache.put(plain(u), res);
      } catch {
        // offline or gone: the next request tries again
      }
    }
  };
  await Promise.all([work(), work(), work(), work()]);
}

self.addEventListener('message', (event) => {
  const data = event.data ?? {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  else if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) event.waitUntil(cacheUrls(data.urls));
});
