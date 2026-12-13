import type { Unit } from './types';

export type NativeNoticeKey = 'about.native_pending' | 'about.native_ai';

/**
 * S6: the disclosure About and Credits show. Any unit still pending shows the pending text; otherwise any unit not
 * signed by a native speaker (waived) shows the AI-review text, which is also true while units load. When every
 * unit carries a native signature, nothing is shown.
 */
export function nativeNoticeKey(units: readonly Pick<Unit, 'review'>[] | null): NativeNoticeKey | null {
  if (units === null) return 'about.native_ai';
  if (units.some((u) => u.review.native === 'pending')) return 'about.native_pending';
  if (units.some((u) => typeof u.review.native !== 'object')) return 'about.native_ai';
  return null;
}
