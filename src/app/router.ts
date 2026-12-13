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
  | { name: 'story' }
  | { name: 'episode'; id: string }
  | { name: 'dialogue'; id: string }
  | { name: 'me'; sub?: string }
  | { name: 'restore' }
  | { name: 'page'; page: Page }
  | { name: 'welcome' }
  | { name: 'pending'; path: string };

export type Tab = 'today' | 'path' | 'story' | 'me';
export const TABS: readonly Tab[] = ['today', 'path', 'story', 'me'];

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
    case 'story':
      return id ? { name: 'episode', id } : { name: 'story' };
    case 'dialogue':
      return id ? { name: 'dialogue', id } : { name: 'today' };
    case 'me':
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
  if (r.name === 'today' || r.name === 'path' || r.name === 'story' || r.name === 'me') return r.name;
  if (r.name === 'unit') return 'path';
  if (r.name === 'episode') return 'story';
  if (r.name === 'page' || r.name === 'restore') return 'me';
  return null;
}

export const route = signal<Route>(typeof location === 'undefined' ? { name: 'today' } : parseHash(location.hash));

export function startRouter(): void {
  window.addEventListener('hashchange', () => {
    route.value = parseHash(location.hash);
  });
}

export function go(hash: string): void {
  if (location.hash === hash) route.value = parseHash(hash);
  else location.hash = hash;
}
