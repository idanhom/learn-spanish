/**
 * Hear first (S68): a scene line made only of words the learner met on an earlier day is played before its text
 * shows, so the ear does the work that the eye would take over (LIS-17, LIS-21). The text follows when the clip ends.
 * Never a line with a Grammar row (its text is what the row points at), and never a line with a detail to catch by
 * ear, which keeps its own "Show text". Pure.
 */
import type { ResolvedToken } from '../content/resolve';
import type { LineBeat } from './types';

/** `metBefore`: the word or phrase was introduced on an earlier day than today. */
export function heardFirst(line: Pick<LineBeat, 'by_ear' | 'pattern'>, tokens: readonly ResolvedToken[], metBefore: (id: string) => boolean): boolean {
  if (line.by_ear || line.pattern || !tokens.length) return false;
  let words = 0;
  for (const { res } of tokens) {
    if (res.kind === 'name') continue;
    if ((res.kind !== 'known' && res.kind !== 'chunk') || !metBefore(res.id)) return false;
    words += 1;
  }
  return words > 0;
}
