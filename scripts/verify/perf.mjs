/**
 * verify-browser step 8, timing (ARC-29): answer feedback within 100 ms of submit under 4x CPU throttling (CDP
 * `Emulation.setCPUThrottlingRate`). In a fresh context the first session starts; on the first trial with options
 * the right option is tapped and the time from the click to the first change of the trial's `role="status"`
 * feedback panel is measured in the page.
 */
import { openClassic } from './flows.mjs';

export const FEEDBACK_MS = 100;

export async function checkFeedbackLatency(newContext, base) {
  const ctx = await newContext({ skipWelcome: true });
  const page = await ctx.newPage();
  const out = { ms: null };
  try {
    await page.goto(`${base}?debug=1`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    await openClassic(page);
    let ans = null;
    for (let k = 0; k < 100 && !(ans && ans.kind === 'option'); k++) {
      await page.waitForTimeout(100);
      ans = await page.evaluate(() => window.__ls.answer());
    }
    if (!ans || ans.kind !== 'option') return { ...out, note: 'no option trial reached' };
    const btn = `.trial .options li:nth-child(${ans.index + 1}) .option-btn`;
    await page.waitForSelector(btn);
    await page.evaluate(() => {
      window.__fb = null;
      const panel = document.querySelector('main .feedback[role=status]');
      document.addEventListener('click', () => {
        window.__t0 = performance.now();
      }, { capture: true, once: true });
      if (panel) {
        new MutationObserver(() => {
          if (window.__t0 !== undefined && window.__fb === null) window.__fb = performance.now() - window.__t0;
        }).observe(panel, { subtree: true, childList: true, characterData: true, attributes: true });
      }
    });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.click(btn);
    await page.waitForFunction(() => window.__fb !== null, null, { timeout: 5000 }).catch(() => undefined);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    out.ms = await page.evaluate(() => (window.__fb === null ? null : Math.round(window.__fb)));
  } finally {
    await ctx.close();
  }
  out.ok = out.ms !== null && out.ms <= FEEDBACK_MS;
  return out;
}
