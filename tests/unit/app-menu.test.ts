/**
 * The header menu (S33): Plan, Backup, Credits and About are reachable from every screen, a session included. Leaving
 * a session through the menu pauses the run, and Today offers to resume it, so nothing is lost by the detour.
 */
import { expect, test } from 'vitest';
import { menuLinks } from '../../src/app/menu';
import en from '../../src/copy/en.json';

const hrefs = (inSession: boolean) => menuLinks(inSession).map((l) => l.href);

test('outside a session the menu reaches the plan, settings, backup, credits and about', () => {
  expect(hrefs(false)).toEqual(['#/plan', '#/settings', '#/backup', '#/credits', '#/about']);
});

test('inside a session the menu reaches the same pages (S33: from every screen)', () => {
  for (const href of ['#/plan', '#/backup', '#/credits', '#/about']) expect(hrefs(true)).toContain(href);
  expect(hrefs(true)).toEqual(hrefs(false));
});

test('every menu link has its label in the copy', () => {
  const copy = en as unknown as Record<string, Record<string, unknown>>;
  for (const l of menuLinks(true)) {
    const [group, key] = l.label.split('.') as [string, string];
    expect(typeof copy[group]?.[key], l.label).toBe('string');
  }
});
