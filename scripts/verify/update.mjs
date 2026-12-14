/**
 * verify-browser step 10, `--update-flow` (ARC-03): build N+1 into `dist-next` with another BUILD_SALT, serve `dist`
 * and then `dist-next` on one port through Vite's `preview()` API, and check that the new worker waits, "Update
 * ready" shows only between exercises (never during one), its tap reloads once into the new build with the log
 * intact, the old shell cache is gone, and no page load fetched assets from both builds.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { preview } from 'vite';

const serve = (outDir, port) => preview({ logLevel: 'warn', build: { outDir }, preview: { host: '127.0.0.1', port, strictPort: true } });
const assetsOf = (dir) => new Set(readdirSync(`${dir}/assets`).filter((f) => !f.endsWith('.map')));

export async function checkUpdate(newContext, port = 4174) {
  const salt = `n1-${Date.now()}`;
  execFileSync('npx', ['vite', 'build', '--outDir', 'dist-next', '--emptyOutDir', '--logLevel', 'warn'], { env: { ...process.env, BUILD_SALT: salt }, stdio: 'inherit' });
  execFileSync('node', ['scripts/inject-sw.mjs', 'dist-next'], { stdio: 'inherit' });
  const idOf = (dir) => JSON.parse(readFileSync(`${dir}/.vite/sw-report.json`, 'utf8')).buildId;
  const [a, b] = [assetsOf('dist'), assetsOf('dist-next')];
  const onlyA = new Set([...a].filter((f) => !b.has(f)));
  const onlyB = new Set([...b].filter((f) => !a.has(f)));
  const out = { ids: [idOf('dist'), idOf('dist-next')] };
  if (out.ids[0] === out.ids[1]) throw new Error('build N+1 has the same build id as build N');

  let server = await serve('dist', port);
  const base = `http://127.0.0.1:${port}/learn-spanish/`;
  const ctx = await newContext({ skipWelcome: true, origin: `http://127.0.0.1:${port}` });
  const page = await ctx.newPage();
  const loads = [];
  page.on('request', (r) => {
    // A document request of the main frame starts a page load; hash changes make none.
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) loads.push(new Set());
    const m = /\/learn-spanish\/assets\/([^/?#]+)$/.exec(r.url());
    if (m && loads.length) loads[loads.length - 1].add(m[1]);
  });
  try {
    await page.goto(`${base}?debug=1`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 30_000 });
    out.saltBefore = (await page.evaluate(() => window.__ls.build())).salt;
    await page.click('.choices li:first-child button');
    await page.waitForSelector('.session .step', { timeout: 15_000 });

    await server.close();
    server = await serve('dist-next', port);
    await page.evaluate(() => window.__ls.checkUpdate());
    await page.waitForFunction(() => window.__ls.sw().updateReady === true, null, { timeout: 30_000 });
    out.shownDuringExercise = await page.locator('.update-ready').count();

    await page.click('.header button:has-text("Leave the session")');
    await page.click('.leave-confirm button:has-text("Leave")');
    await page.waitForSelector('.update-ready', { timeout: 15_000 });
    out.shownOnToday = await page.locator('.update-ready').count();
    await page.screenshot({ path: 'artifacts/update-ready-360x800-light.png', fullPage: true });
    const digest = await page.evaluate(() => window.__ls.digest());
    await Promise.all([page.waitForNavigation({ timeout: 30_000 }), page.click('.update-ready button')]);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    out.saltAfter = (await page.evaluate(() => window.__ls.build())).salt;
    out.digestKept = (await page.evaluate(() => window.__ls.digest())) === digest;
    out.shellCaches = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('learn-spanish-shell-')));
    out.reloads = loads.length;
    out.mixed = loads.filter((s) => [...s].some((f) => onlyA.has(f)) && [...s].some((f) => onlyB.has(f))).length;
    out.lastLoadNew = [...(loads[loads.length - 1] ?? [])].some((f) => onlyB.has(f));
  } finally {
    await ctx.close();
    await server.close();
  }
  out.ok = out.saltBefore === '' && out.saltAfter === salt && out.shownDuringExercise === 0 && out.shownOnToday === 1
    && out.digestKept && out.mixed === 0 && out.lastLoadNew && out.shellCaches.length === 1 && out.shellCaches[0].endsWith(out.ids[1]);
  return out;
}
