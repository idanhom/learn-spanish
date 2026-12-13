/**
 * verify-browser's audits (app-architecture "Build, test and deploy", steps 1, 7 and 8): every context deletes
 * `navigator.gpu` and `window.LanguageModel` before the app runs (ARC-16); every request of every page and service
 * worker is checked against the preview origin (SPE-29: `data:` and `blob:` excepted); console errors and page
 * errors are collected; first-load LCP and CLS are read from a PerformanceObserver.
 */

export function makeAudit(origin) {
  const audit = { foreign: [], errors: [], audio: new Set(), requests: [] };
  audit.watchContext = (ctx, tag, own = origin) => {
    ctx.on('request', (r) => {
      const u = r.url();
      audit.requests.push(u);
      if (!u.startsWith(`${own}/`) && !u.startsWith('data:') && !u.startsWith('blob:')) audit.foreign.push(`${tag}: ${u}`);
      if (/\/audio\/[0-9a-f]+\.webm$/.test(u)) audit.audio.add(u);
    });
    ctx.on('page', (p) => audit.watchPage(p, tag));
  };
  audit.watchPage = (page, tag) => {
    page.on('console', (m) => {
      if (m.type() === 'error') audit.errors.push(`${tag}: ${m.text()}`);
    });
    page.on('pageerror', (e) => audit.errors.push(`${tag}: ${String(e)}`));
  };
  return audit;
}

/** Init script: no WebGPU and no Prompt API (ARC-16, ARC-24), and the first-load paint metrics. */
function initScript() {
  try {
    delete Navigator.prototype.gpu;
  } catch {
    // not present
  }
  try {
    delete window.LanguageModel;
  } catch {
    // not present
  }
  window.__perf = { lcp: 0, cls: 0 };
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__perf.lcp = Math.max(window.__perf.lcp, e.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {
    // older engines: metrics stay 0
  }
}

/**
 * A browser context with the init script and the audit attached. `skipWelcome` marks the welcome as seen; `origin`
 * is the context's own origin when it is not the preview's (the update flow's own server).
 */
export async function newContext(browser, audit, tag, o = {}) {
  const { skipWelcome = false, origin, ...opts } = o;
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, ...opts });
  await ctx.addInitScript(initScript);
  if (skipWelcome) {
    await ctx.addInitScript(() => {
      try {
        if (!localStorage.getItem('learn-spanish-prefs')) localStorage.setItem('learn-spanish-prefs', JSON.stringify({ welcomed: true }));
      } catch {
        // storage blocked
      }
    });
  }
  audit.watchContext(ctx, tag, origin);
  return ctx;
}
