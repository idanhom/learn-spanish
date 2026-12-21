/**
 * Plays a scene through the UI (S48, trial):  node scripts/verify/scene.mjs  (needs npm run preview). It answers
 * wrongly once where a wrong answer has a consequence, reloads in the middle, and checks that every line was heard,
 * that nothing says "No audio yet", that the page never scrolls sideways, and that the lesson stays open.
 */
import { readFileSync } from 'node:fs';
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';

const UNIT = 'L1-U04';
/** The line to tap, by beat; the first visit may take a detour. */
const PICKS = {
  photo: ['¿Quién es la otra niña?'], 'my-address': ['No sé. ¡Tengo hambre!', 'Vivo aquí, arriba de la Fonda Lupita.'], know: ['No, todavía no.'],
  choose: ['Nada, doña Lupe. Hablamos de mi cuarto.'],
};
const TYPED = { hub: ['hola', '¿Dónde vives?'], number: ['32', '22'], 'say-number': ['número veintidós'], 'say-home': ['cerca del centro'] };

export async function checkScene(freshContext, base, shoot = async () => undefined) {
  const unit = JSON.parse(readFileSync(`content/units/${UNIT}.json`, 'utf8'));
  const scene = unit.play.scenes[0];
  const beatOf = (id) => scene.beats.find((b) => b.id === id);
  const ctx = await freshContext({ skipWelcome: true });
  const out = { ok: false, beats: [], silent: [], wide: [], noAudio: [], given: [], reloaded: null };
  const visits = {};
  const shots = new Set(['photo', 'w1', 'home', 'home-write', 'number', 'number-no', 'say-number', 'hub', 'caught', 'choose', 'end']);
  try {
    const page = await ctx.newPage();
    await page.setViewportSize({ width: 360, height: 740 });
    const open = async () => {
      await page.goto(`${base}?debug=1#/unit/${UNIT}`);
      await page.getByRole('button', { name: 'Play as a scene' }).click({ timeout: 30_000 });
      await page.waitForSelector('.scene-beat');
    };
    const beatNow = () => page.locator('.scene-beat').getAttribute('data-beat');
    const primary = () => page.locator('main .btn-primary').last().click();
    await open();
    for (let n = 0; n < 120; n++) {
      const id = await beatNow();
      const b = beatOf(id);
      const visit = visits[id] ?? 0;
      visits[id] = visit + 1;
      out.beats.push(id);
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) out.wide.push(id);
      if (await page.locator('main', { hasText: 'No audio yet' }).count()) out.noAudio.push(id);
      if (shots.has(id) && visit === 0) await shoot(page, `scene-${id}`);
      const text = await page.locator('.scene').textContent();
      if ((id === 'number' && visit === 0 && /veintidós/i.test(text)) || (id === 'say-number' && /22/.test(text))) out.given.push(id);
      if (b.kind === 'end') break;
      const steps = await page.evaluate(() => window.__ls.clips().length);
      if (b.kind === 'line') {
        const heard = await page.waitForFunction((es) => window.__ls.clips().at(-1)?.text === es, b.es, { timeout: 5000 }).then(() => true, () => false);
        if (!heard) out.silent.push(id);
        await primary();
      } else if (b.kind === 'tell') await primary();
      else if (b.kind === 'words') {
        for (let k = 0; k < b.words.length; k++) await primary();
      } else if (b.kind === 'item') {
        await page.fill('.trial input.field-input', b.item.answers[0]);
        await page.keyboard.press('Enter');
        await page.locator('main .btn-primary').last().waitFor();
        await page.waitForFunction((was) => window.__ls.clips().length >= was, steps);
        await primary();
      } else if (b.options) {
        const want = PICKS[id][Math.min(visit, PICKS[id].length - 1)];
        await page.locator('.scene-beat .option-btn', { hasText: want }).click();
      } else {
        const list = TYPED[id] ?? [b.model_es];
        await page.fill('.scene-beat input.field-input', list[Math.min(visit, list.length - 1)]);
        await page.keyboard.press('Enter');
        if (id === 'number' && visit === 0) {
          await page.waitForTimeout(500);
          await page.reload();
          await open();
          out.reloaded = await beatNow();
        }
      }
      await page.waitForTimeout(150);
    }
    out.form = await page.locator('.scene-form').textContent();
    await primary();
    await page.waitForSelector('.scene', { state: 'detached' });
    await page.waitForTimeout(500);
    await page.goto(`${base}?debug=1#/unit/${UNIT}`);
    out.lessonOpen = (await page.locator('.sessions .muted', { hasText: 'Done' }).count()) === 0;
    out.ok = out.beats.at(-1) === 'end' && !out.silent.length && !out.wide.length && !out.noAudio.length && !out.given.length && out.reloaded === 'number-no'
      && out.beats.includes('hungry') && out.beats.includes('hub-again') && out.beats.includes('kept') && out.lessonOpen;
    return out;
  } catch (e) {
    return { ...out, error: String(e).slice(0, 600) };
  } finally {
    await ctx.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
  const audit = makeAudit(new URL(BASE).origin);
  const browser = await launch();
  const r = await checkScene((o = {}) => newContext(browser, audit, 'scene', o), BASE, (page, name) => page.screenshot({ path: `artifacts/${name}.png`, fullPage: true }));
  await browser.close();
  console.log(JSON.stringify(r, null, 1));
  console.log('ok', r.ok, 'errors', JSON.stringify(audit.errors).slice(0, 600));
  process.exit(r.ok && !audit.errors.length ? 0 : 1);
}
