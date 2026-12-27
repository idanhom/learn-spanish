/**
 * Hash router (ARC-01, S9): hash routes only, so GitHub Pages serves one index.html. `parseHash` is pure; the
 * `route` signal follows `hashchange`. Unknown routes fall back to Today.
 */
import { signal } from '@preact/signals';

export type Route =
  | { name: 'today' }
  | { name: 'session' }
  | { name: 'path' }
  | { name: 'unit'; id: string }
  | { name: 'person'; id: string }
  | { name: 'practice'; sub?: string }
  | { name: 'episode'; id: string }
  | { name: 'dialogue'; id: string }
  | { name: 'me'; sub?: string }
  | { name: 'restore' }
  | { name: 'page'; page: Page }
  | { name: 'welcome' };

/** S33: Practice replaces the Story tab (episodes, conversations to redo, the notebook, the weekly log). */
export type Tab = 'today' | 'path' | 'practice' | 'me';
export const TABS: readonly Tab[] = ['today', 'path', 'practice', 'me'];
/** Me views that moved to Practice (S33); their old links still land there. */
const MOVED_TO_PRACTICE = new Set(['notebook', 'log']);

/** Pages reached from the Me tab (part 4a): plan, settings, backup, credits, about. */
export type Page = 'plan' | 'settings' | 'backup' | 'credits' | 'about';
const PAGES = new Set<string>(['plan', 'settings', 'backup', 'credits', 'about']);

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').split('?')[0] ?? '';
  const [head = '', ...rest] = path.split('/').map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  const id = rest.join('/');
  switch (head) {
    case '':
    case 'today':
      return { name: 'today' };
    case 'session':
      return { name: 'session' };
    case 'path':
      return { name: 'path' };
    case 'unit':
      return id ? { name: 'unit', id } : { name: 'path' };
    case 'person':
      return id ? { name: 'person', id } : { name: 'path' };
    case 'story':
      return id ? { name: 'episode', id } : { name: 'practice' };
    case 'practice':
      return id ? { name: 'practice', sub: id } : { name: 'practice' };
    case 'dialogue':
      return id ? { name: 'dialogue', id } : { name: 'today' };
    case 'me':
      if (MOVED_TO_PRACTICE.has(id)) return { name: 'practice', sub: id };
      return id ? { name: 'me', sub: id } : { name: 'me' };
    case 'restore':
      return { name: 'restore' };
    case 'welcome':
      return { name: 'welcome' };
    default:
      return PAGES.has(head) ? { name: 'page', page: head as Page } : { name: 'today' };
  }
}

export function tabOf(r: Route): Tab | null {
  if (r.name === 'today' || r.name === 'path' || r.name === 'practice' || r.name === 'me') return r.name;
  if (r.name === 'unit' || r.name === 'person') return 'path';
  if (r.name === 'episode') return 'practice';
  if (r.name === 'page' || r.name === 'restore') return 'me';
  return null;
}

/**
 * A place a deep page returns to: a tab, a unit page, a Me view, or the running session. Pages, episodes and
 * dialogues are not; their Back link and the highlighted tab follow the last such place.
 */
export function isHub(r: Route): boolean {
  return r.name === 'today' || r.name === 'path' || r.name === 'unit' || r.name === 'practice' || r.name === 'me' || r.name === 'session';
}

/** The tab to highlight: a deep page keeps the tab it was opened from. */
export function tabFor(r: Route, hub: string): Tab | null {
  if (isHub(r) || r.name === 'welcome') return tabOf(r);
  const from = parseHash(hub);
  return from.name === 'session' ? null : (tabOf(from) ?? tabOf(r));
}

/** The normalised hash of a route that is a hub, or null. */
export function hubHash(hash: string): string | null {
  return isHub(parseHash(hash)) ? `#/${hash.replace(/^#\/?/, '').split('?')[0] ?? ''}` : null;
}

export const route = signal<Route>(typeof location === 'undefined' ? { name: 'today' } : parseHash(location.hash));
/** The last hub the learner was on (see `isHub`), where Back leads. */
export const lastHub = signal<string>((typeof location !== 'undefined' && hubHash(location.hash)) || '#/today');

export function startRouter(): void {
  window.addEventListener('hashchange', () => {
    route.value = parseHash(location.hash);
    const hub = hubHash(location.hash);
    if (hub) lastHub.value = hub;
  });
}

export function go(hash: string): void {
  if (location.hash === hash) route.value = parseHash(hash);
  else location.hash = hash;
}
