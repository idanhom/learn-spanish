/**
 * Restore link and file name (ARC-11). The payload travels only in the fragment (`#restore=`), never in the path
 * or query; `main.tsx` reads it before anything renders, keeps it in memory and replaces the URL with `#/restore`.
 * A link is offered only when the payload is at most 32,768 characters; otherwise the file is the way.
 * The base URL comes from the running page (origin plus Vite's base), so no other origin is named in code.
 */
import { RESTORE_LINK_MAX } from '../config';

export const RESTORE_PREFIX = '#restore=';
export const RESTORE_ROUTE = '#/restore';

export function linkFits(payload: string): boolean {
  return payload.length <= RESTORE_LINK_MAX;
}

/** `base` is the app URL, such as `location.origin + import.meta.env.BASE_URL`. Null when the payload is too big. */
export function restoreLink(payload: string, base: string): string | null {
  if (!linkFits(payload)) return null;
  const url = base.replace(/#.*$/, '');
  return `${url}${RESTORE_PREFIX}${payload}`;
}

/** The payload in a location hash, or null. Messaging apps sometimes percent-encode the fragment. */
export function readRestoreFragment(hash: string): string | null {
  if (!hash.startsWith(RESTORE_PREFIX)) return null;
  const raw = hash.slice(RESTORE_PREFIX.length);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

const pad = (n: number) => String(n).padStart(2, '0');

/** `learn-spanish-backup-YYYY-MM-DD.txt`, the local calendar date (a .txt so Web Share accepts it, ARC-10). */
export function backupFileName(now: number): string {
  const d = new Date(now);
  return `learn-spanish-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.txt`;
}
