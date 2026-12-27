/**
 * verify-browser screenshots (step 9) and the route checks of step 8.
 * - `makeShooter`: at each screen kind, once, four screenshots (360 and 1280 by 800, light and dark) to
 *   `artifacts/<kind>-<w>x800-<scheme>.png`, with the page's scroll width recorded (no horizontal overflow).
 *   The theme follows `prefers-color-scheme` by default, so `emulateMedia` switches it in place.
 * - `checkRoutes`: every route at 320 px (no horizontal scroll) and axe at 360 by 800 in a context that bypasses the
 *   CSP so axe can be injected (zero serious or critical findings, ARC-28).
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const COMBOS = [[360, 'light'], [360, 'dark'], [1280, 'light'], [1280, 'dark']];
export const ROUTES = ['#/today', '#/path', '#/practice', '#/practice/notebook', '#/practice/log', '#/me', '#/me/skills', '#/me/words',
  '#/me/grammar', '#/me/memory', '#/me/time', '#/me/checks', '#/me/speaking', '#/me/data',
  '#/plan', '#/settings', '#/backup', '#/credits', '#/about', '#/unit/L0-U01', '#/welcome'];

/** The unit whose pack for a conversation with a person is opened for the audit. */
const PERSON_UNIT = 'L1-U05';

export function makeShooter(page, dir, wanted) {
  mkdirSync(dir, { recursive: true });
  const taken = new Set();
  const out = { files: [], overflow: [] };
  const shoot = async (kind) => {
    if (taken.has(kind) || (wanted && !wanted.includes(kind))) return;
    taken.add(kind);
    for (const [w, scheme] of COMBOS) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForTimeout(120);
      const file = join(dir, `${kind}-${w}x800-${scheme}.png`);
      await page.screenshot({ path: file, fullPage: true });
      out.files.push(file);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) out.overflow.push(`${kind} at ${w}: ${sw}`);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ colorScheme: 'light' });
  };
  return { shoot, out, taken };
}

export async function checkRoutes(browser, newContext, base) {
  const require = createRequire(import.meta.url);
  const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const ctx = await newContext({ bypassCSP: true, skipWelcome: true });
  const page = await ctx.newPage();
  const out = { overflow320: [], axe: {}, serious: [] };
  // A button whose spoken name leaves out its visible text is off in axe by default (skill feedback 221).
  const audit = async (name) => {
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.addScriptTag({ content: axeSource });
      const found = await page.evaluate(async () => {
        const res = await window.axe.run(document, { resultTypes: ['violations'], rules: { 'label-content-name-mismatch': { enabled: true } } });
        return res.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, target: v.nodes[0]?.target?.join(' ') }));
      });
      out.axe[`${name} ${scheme}`] = found.length;
      for (const v of found) if (v.impact === 'serious' || v.impact === 'critical') out.serious.push(`${name} ${scheme}: ${v.id} (${v.impact}, ${v.n}) ${v.target ?? ''}`);
    }
    await page.emulateMedia({ colorScheme: 'light' });
  };
  for (const r of ROUTES) {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`${base}?debug=1${r}`);
    await page.waitForSelector('main h1', { timeout: 30_000 });
    await page.waitForTimeout(300);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > 320) out.overflow320.push(`${r}: ${sw}`);
    await page.setViewportSize({ width: 360, height: 800 });
    await audit(r);
  }
  // A scene is no route: the first turn of the first scene has a spoken line with its EN button above answer options
  // with their "Hear it" buttons.
  await page.goto(`${base}?debug=1#/unit/L0-U01`);
  await page.locator('.unit-rows [data-session="1"]').getByRole('button', { name: /^Play/ }).click({ timeout: 30_000 });
  await page.waitForSelector('.scene-beat');
  for (let i = 0; i < 12 && !(await page.locator('.scene-beat .options').count()); i++) {
    await page.locator('.scene-beat').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
  }
  out.sceneTurn = { options: await page.locator('.scene-beat .options .option').count(), bubble: await page.locator('.scene-beat .bubble').count() };
  await audit('scene turn');
  // "Practise with a person" opens once its unit is done: the open screen is checked, not the note that it is closed.
  await page.goto(`${base}?debug=1#/today`);
  await page.waitForFunction((ids) => window.__ls?.completeUnits(ids).then((n) => n === ids.length), [PERSON_UNIT], { polling: 500 });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(`${base}?debug=1#/person/${PERSON_UNIT}`);
  await page.waitForSelector('.person-log', { timeout: 30_000 });
  await page.waitForTimeout(300);
  const personWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  if (personWidth > 320) out.overflow320.push(`#/person/${PERSON_UNIT}: ${personWidth}`);
  await page.setViewportSize({ width: 360, height: 800 });
  await audit(`#/person/${PERSON_UNIT}`);
  out.person = await page.locator('.person .card').count();
  await ctx.close();
  out.ok = out.overflow320.length === 0 && out.serious.length === 0 && out.sceneTurn.options > 0 && out.sceneTurn.bubble > 0 && out.person > 0;
  return out;
}
