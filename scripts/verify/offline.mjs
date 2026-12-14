/**
 * verify-browser step 5 (ARC-04, checklist items 10 and 17): wait for the service worker to control the page and
 * for the unit packs to be cached, go offline, reload, and check that the shell renders Today (units and the
 * lexicon index come from the cache), a step of the cached unit runs, and a cached clip plays from the worker.
 */

async function cacheCount(page, name) {
  return page.evaluate(async (n) => (await (await caches.open(n)).keys()).length, name);
}

export async function checkOffline(page, ctx, base) {
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller !== null, null, { timeout: 30_000 });
  // The units the first visit loaded before the worker took over arrive through CACHE_URLS; wait for them.
  let units = 0;
  for (let k = 0; k < 60 && units < 2; k++) {
    units = await cacheCount(page, 'learn-spanish-units');
    if (units < 2) await page.waitForTimeout(250);
  }
  const shellCaches = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('learn-spanish-shell-')));
  const media = await cacheCount(page, 'learn-spanish-media');

  const fromWorker = [];
  const onResponse = (r) => {
    if (/\/audio\/[0-9a-f]+\.webm$/.test(r.url())) fromWorker.push({ status: r.status(), sw: r.fromServiceWorker() });
  };
  await ctx.setOffline(true);
  const out = { shellCaches, units, media };
  try {
    await page.goto(`${base}?debug=1#/today`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    out.today = true;
    page.on('response', onResponse);
    out.clip = await page.evaluate(async () => {
      const keys = await (await caches.open('learn-spanish-media')).keys();
      const clip = keys.find((k) => k.url.endsWith('.webm'));
      if (!clip) return { status: 0 };
      const r = await fetch(clip.url);
      return { status: r.status, bytes: (await r.arrayBuffer()).byteLength };
    });
    out.practice = await page.evaluate(() => window.__ls.practice('L0-U01'));
    await page.waitForSelector('.trial', { timeout: 15_000 });
    await page.waitForFunction(() => window.__ls.state().trial !== null, null, { timeout: 15_000 }).catch(() => undefined);
    out.step = await page.evaluate(() => window.__ls.state().trial);
    const play = page.locator('.trial button.btn-play').first();
    if (await play.count()) {
      await play.click();
      await page.waitForTimeout(800);
    }
    await page.click('.header button:has-text("Leave the session")');
    await page.click('.leave-confirm button:has-text("Leave")');
    await page.waitForSelector('.choices button', { timeout: 30_000 });
  } finally {
    page.off('response', onResponse);
    await ctx.setOffline(false);
  }
  out.clipsFromWorker = fromWorker;
  out.ok = out.today === true && shellCaches.length === 1 && units >= 2 && out.clip.status === 200 && Boolean(out.step)
    && fromWorker.every((r) => r.status === 200 && r.sw);
  return out;
}
