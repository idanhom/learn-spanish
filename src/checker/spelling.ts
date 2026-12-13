/**
 * Spelling classes (SYL-26). The spelling key of a folded token applies these rewrites in order: v to b; z to s;
 * ce, ci to se, si; qu to k; c before a, o, u or a consonant other than h to k; ll to y; rr to r; ge, gi to je, ji;
 * h removed except in ch; ñ to n. Two tokens with the same key differ only by spelling classes; a class is
 * involved when the keys differ once its own rewrites are left out.
 */

export type SpellingClass = 'b_v' | 's_c_z' | 'll_y' | 'h' | 'g_j' | 'c_qu_k' | 'r_rr' | 'n_tilde' | 'accent' | 'inverted_mark';

type Rule = { cls: SpellingClass; apply: (s: string) => string };

const RULES: readonly Rule[] = [
  { cls: 'b_v', apply: (s) => s.replace(/v/g, 'b') },
  { cls: 's_c_z', apply: (s) => s.replace(/z/g, 's') },
  { cls: 's_c_z', apply: (s) => s.replace(/c([eéií])/g, 's$1') },
  { cls: 'c_qu_k', apply: (s) => s.replace(/qu/g, 'k') },
  { cls: 'c_qu_k', apply: (s) => s.replace(/c(?=[aáoóuúü]|[bcdfgjklmnñpqrstvwxyz])/g, 'k') },
  { cls: 'll_y', apply: (s) => s.replace(/ll/g, 'y') },
  { cls: 'r_rr', apply: (s) => s.replace(/rr/g, 'r') },
  { cls: 'g_j', apply: (s) => s.replace(/g([eéií])/g, 'j$1') },
  { cls: 'h', apply: (s) => s.replace(/(?<!c)h/g, '') },
  { cls: 'n_tilde', apply: (s) => s.replace(/ñ/g, 'n') },
];

function keyWithout(token: string, skip?: SpellingClass): string {
  let s = token;
  for (const r of RULES) if (r.cls !== skip) s = r.apply(s);
  return s;
}

/** The spelling key of a token (pass it folded for the checker's step 5). */
export const spellingKey = (token: string): string => keyWithout(token);

const CLASSES: readonly SpellingClass[] = ['b_v', 's_c_z', 'll_y', 'h', 'g_j', 'c_qu_k', 'r_rr', 'n_tilde'];

/**
 * The classes that separate a typed token from its target, given that their folded spelling keys match.
 * `accent` is added when the accents differ too.
 */
export function spellingClasses(typed: string, target: string, foldFn: (s: string) => string): SpellingClass[] {
  const t = foldFn(typed);
  const g = foldFn(target);
  const out = CLASSES.filter((c) => keyWithout(t, c) !== keyWithout(g, c));
  if (keyWithout(typed) !== keyWithout(target)) out.push('accent');
  return out;
}
