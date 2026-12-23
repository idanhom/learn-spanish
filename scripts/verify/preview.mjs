/**
 * The preview (S51):  node scripts/verify/preview.mjs  (needs npm run preview).
 * The learner has one event of their own. They start "Look around" from Path, and every session, scene, episode and
 * unit check of every built unit opens (units spread over a few contexts). Then back to the course: the learner's own
 * log is the same as before, and the units are locked again.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')));
const LANES = 4;

const digest = (page) => page.evaluate(() => window.__ls.digest());
async function loaded(page) {
  await page.waitForSelector('.path-units', { timeout: 30_000 });
}
const go = (page, hash) => page.evaluate((h) => { location.hash = h; }, hash);

async function openAll(page, unit, out) {
  const enter = async (name, button) => {
    await go(page, `#/unit/${unit.id}`);
    await page.waitForSelector('.unit-page h1');
    await button().click({ timeout: 10_000 });
    await page.waitForSelector('.session .step, .session .scene, .session section', { timeout: 10_000 });
    const text = (await page.locator('.session').innerText()).trim();
    if (text.length < 20) out.empty.push(`${unit.id} ${name}`);
    out.opened += 1;
  };
  for (const s of unit.sessions) await enter(`session ${s.n}`, () => page.getByRole('button', { name: `Open session ${s.n}`, exact: true }));
  for (const s of unit.play?.scenes ?? []) await enter(`scene ${s.session}`, () => page.locator(`.unit-rows [data-session="${s.session}"]`).getByRole('button', { name: 'Play the scene' }));
  await enter('check', () => page.getByRole('button', { name: 'Start the unit check' }));
  await go(page, `#/story/${unit.episode.id}`);
  await page.getByRole('button', { name: 'Play the episode', exact: true }).waitFor({ timeout: 10_000 });
}

async function lane(freshContext, base, own, shoot) {
  const out = { opened: 0, empty: [] };
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1#/path`);
    await loaded(page);
    await page.waitForFunction(() => window.__ls.completeSessions('L0-U01', [1]).then((n) => n > 0), null, { polling: 500 });
    const before = await digest(page);
    await page.getByRole('button', { name: 'Look around: open every unit' }).click();
    await page.waitForSelector('.preview-bar');
    await loaded(page);
    out.startsEmpty = (await page.evaluate(() => window.__ls.state().events)) === 0;
    for (const u of own) await openAll(page, u, out);
    if (shoot) {
      await go(page, '#/unit/L1-U04');
      await page.waitForSelector('.unit-page h1');
      await shoot(page, 'preview-unit');
      out.wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    }
    await page.reload();
    await page.waitForSelector('.preview-bar');
    out.keptOnReload = (await page.waitForFunction(() => window.__ls.state().events > 0).then(() => true));
    await page.getByRole('button', { name: 'Back to my course' }).click();
    await page.waitForSelector('.preview-bar', { state: 'detached' });
    await page.waitForFunction(() => window.__ls?.state().events > 0);
    out.sameLog = (await digest(page)) === before;
    await go(page, '#/unit/L1-U04');
    await page.waitForSelector('.unit-page h1');
    out.locked = (await page.getByRole('button', { name: /^Open session/ }).count()) === 0;
    out.ok = out.startsEmpty && out.keptOnReload && out.sameLog && out.locked && !out.wide && !out.empty.length;
  } catch (e) {
    out.ok = false;
    out.error = String(e).slice(0, 600);
  } finally {
    await ctx.close();
  }
  return out;
}

export async function checkPreview(freshContext, base, shoot) {
  const lanes = await Promise.all(Array.from({ length: LANES }, (_, i) => lane(freshContext, base, units.filter((_u, j) => j % LANES === i), i === 0 ? shoot : undefined)));
  const expected = units.reduce((n, u) => n + u.sessions.length + (u.play?.scenes.length ?? 0) + 1, 0);
  const opened = lanes.reduce((n, l) => n + l.opened, 0);
  return { ok: lanes.every((l) => l.ok) && opened === expected, units: units.length, opened, expected, lanes };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
  const audit = makeAudit(new URL(BASE).origin);
  const browser = await launch();
  let n = 0;
  const r = await checkPreview((o = {}) => newContext(browser, audit, `preview${++n}`, o), BASE, (page, name) => page.screenshot({ path: `artifacts/${name}.png`, fullPage: true }));
  await browser.close();
  console.log(JSON.stringify(r, null, 1), 'errors', JSON.stringify(audit.errors).slice(0, 800));
  process.exit(r.ok && !audit.errors.length ? 0 : 1);
}
