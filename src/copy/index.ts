/**
 * English UI copy. Every string a component shows comes from en.json through `t(path, vars)`; components never
 * hard-code English (a source scan in tests/unit/copy.test.ts fails on JSX text with letters). A missing path
 * returns the path itself, so a slip is visible on screen and never a crash.
 */
import en from './en.json';

export const copy = en;

type Tree = { readonly [k: string]: string | Tree };

export type CopyVars = Readonly<Record<string, string | number>>;

/** Fill `{name}` slots; unknown slots stay as written. */
export function fill(template: string, vars?: CopyVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function lookup(path: string): string | undefined {
  let node: string | Tree | undefined = en as Tree;
  for (const part of path.split('.')) {
    if (node === undefined || typeof node === 'string') return undefined;
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function t(path: string, vars?: CopyVars): string {
  const s = lookup(path);
  return s === undefined ? path : fill(s, vars);
}
