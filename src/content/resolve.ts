/**
 * Gloss resolver: mirrors `resolve_tokens` in the skill's scripts/validate_course.py (APP-07, MEM-18).
 * Order: multiword names, then the longest chunk taught up to the unit on screen, then a form taught up to that
 * unit, then a single-token proper noun, then the local glosses map, then a form from a later unit.
 */
import type { Dialogue, Glosses, Unit, UnitId } from './types';
import type { LexiconIndex } from './lexicon';
import { tokenSpans, tokens } from './text';

export type Resolution =
  | { kind: 'chunk'; id: string }
  | { kind: 'known'; id: string }
  | { kind: 'name' }
  | { kind: 'glossed'; gloss: string }
  | { kind: 'later'; id: string }
  | { kind: 'unknown' };

export interface ResolvedToken {
  token: string;
  res: Resolution;
}

export interface ResolveOptions {
  /** Chunks starting with ¿ match as a run only inside ¿...? (false for dialogue patterns). Default true. */
  strictQuestions?: boolean;
}

export function resolveTokens(
  text: string,
  index: LexiconIndex,
  unit: UnitId,
  glosses: Glosses,
  opts: ResolveOptions = {},
): ResolvedToken[] {
  const strict = opts.strictQuestions ?? true;
  const spans = tokenSpans(text);
  const toks = spans.map((s) => s.token);
  const out: (Resolution | undefined)[] = new Array<Resolution | undefined>(toks.length).fill(undefined);
  const free = (i: number, n: number) => out.slice(i, i + n).every((r) => r === undefined);
  const matches = (i: number, seq: string[]) => seq.every((t, j) => toks[i + j] === t);

  const seqs = [...index.names.seqs].filter((s) => s.length >= 2).sort((a, b) => b.length - a.length);
  for (const seq of seqs) {
    for (let i = 0; i + seq.length <= toks.length; i++) {
      if (matches(i, seq) && free(i, seq.length)) for (let j = 0; j < seq.length; j++) out[i + j] = { kind: 'name' };
    }
  }

  const limit = index.order(unit);
  for (let i = 0; i < toks.length; i++) {
    if (out[i]) continue;
    for (const c of index.chunksAt(toks[i] as string, unit)) {
      const n = c.seq.length;
      if (!matches(i, c.seq) || !free(i, n)) continue;
      if (strict && n > 1 && c.questionFrom <= limit && !spans.slice(i, i + n).every((s) => s.inQuestion)) continue;
      for (let j = 0; j < n; j++) out[i + j] = { kind: 'chunk', id: c.id };
      i += n - 1;
      break;
    }
  }

  return toks.map((token, i) => {
    const done = out[i];
    if (done) return { token, res: done };
    const known = index.ownerUpTo(token, unit);
    if (known) return { token, res: { kind: 'known', id: known } };
    if (index.names.has(token)) return { token, res: { kind: 'name' } };
    const gloss = glosses[token];
    if (gloss !== undefined) return { token, res: { kind: 'glossed', gloss } };
    const later = index.owner(token);
    if (later) return { token, res: { kind: 'later', id: later } };
    return { token, res: { kind: 'unknown' } };
  });
}

const lower = (g: Glosses | undefined): Glosses =>
  Object.fromEntries(Object.entries(g ?? {}).map(([k, v]) => [k.toLowerCase(), v]));

/** S42: inside its conversation, every word of a card entry carries the entry's English (the skill's `card_glosses`). */
function cardGlosses(d: Dialogue | undefined): Glosses {
  return Object.fromEntries((d?.card ?? []).flatMap((entry) => tokens(entry.es).map((tok) => [tok, entry.gloss_en])));
}

/**
 * The local glosses for a string on screen: dialogue over unit, or episode over unit. A conversation's card sits
 * under both: a card word is glossed, never taught, and covered in that conversation only (S16, S42).
 */
export function glossesFor(unit: Unit, scope: { dialogue?: string; episode?: boolean } = {}): Glosses {
  const base = lower(unit.glosses);
  if (scope.episode) return { ...base, ...lower(unit.episode.glosses) };
  if (scope.dialogue) {
    const d = unit.dialogues.find((x) => x.id === scope.dialogue);
    return { ...cardGlosses(d), ...base, ...lower(d?.glosses) };
  }
  return base;
}
