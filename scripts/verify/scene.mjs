/**
 * Plays the unit's scenes through the UI (S48):  node scripts/verify/scene.mjs [session ...]  (needs npm run preview).
 * One browser context per scene, side by side, each with the sessions before it done. A typed answer is wrong the
 * first time and right the second, a picked line and a place on the map go through every choice that comes back, and
 * each scene is reloaded once in the middle. Checked: every line was heard, nothing says "No audio yet", nothing
 * scrolls sideways, a detail to catch by ear is not on screen, and the finished scene completed its session.
 * `checkCarried` plays scene 1 into scene 3, where Mariana remembers what the learner said.
 */
import { readFileSync } from 'node:fs';
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';

const UNIT = 'L1-U04';
const WRONG = { ask: 'zzz', note: '99' };
const unit = JSON.parse(readFileSync(`content/units/${UNIT}.json`, 'utf8'));
const scenes = unit.play.scenes;
const fill = (pattern) => pattern.replace('{a}', 'la cocina').replace('{b}', 'es muy');

/** Opens the unit page and starts the scene; `done`: sessions to mark as finished first. */
async function openScene(page, base, scene, done) {
  await page.goto(`${base}?debug=1#/unit/${UNIT}`);
  await page.waitForFunction(() => window.__ls !== undefined);
  // The hook is there before the course is loaded; until then it marks nothing and answers 0.
  for (let n = 0; done.length && !(await page.evaluate(([u, ns]) => window.__ls.completeSessions(u, ns), [UNIT, done])); n++) {
    if (n > 60) throw new Error('the course did not load');
    await page.waitForTimeout(250);
  }
  await page.locator('.card', { hasText: `Scene ${scene.session}:` }).getByRole('button').click({ timeout: 30_000 });
  await page.waitForSelector('.scene-beat');
}

/** `pick(beat, visit)`: the line to tap, else each in turn; `careful`: no deliberate mistakes. */
async function playScene(page, base, scene, { shoot = async () => undefined, pick, careful = false, reload = true, until } = {}) {
  const out = { beats: [], silent: [], wide: [], noAudio: [], given: [], reloaded: null, done: false };
  const visits = {};
  const beatNow = () => page.locator('.scene-beat').getAttribute('data-beat');
  const primary = () => page.locator('main .btn-primary').last().click();
  for (let n = 0; n < 260; n++) {
    const id = await beatNow();
    const b = scene.beats.find((x) => x.id === id);
    const visit = visits[id] ?? 0;
    visits[id] = visit + 1;
    out.beats.push(id);
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) out.wide.push(id);
    if (await page.locator('main', { hasText: 'No audio yet' }).count()) out.noAudio.push(id);
    if (visit === 0) await shoot(page, `scene-${scene.session}-${id}`, b);
    if (b.kind === 'end' || id === until) break;
    if (b.kind === 'line') {
      const heard = await page.waitForFunction((es) => window.__ls.clips().at(-1)?.text === es, b.es, { timeout: 5000 }).then(() => true, () => false);
      if (!heard) out.silent.push(id);
      if (b.by_ear && (await page.locator('.bubble').textContent()).includes(b.es)) out.given.push(id);
      await primary();
    } else if (b.kind === 'words') {
      for (let k = 0; k < b.words.length; k++) await primary();
    } else if (b.kind === 'item') {
      await page.fill('.trial input.field-input', b.item.answers[0]);
      await page.keyboard.press('Enter');
      await page.locator('.trial input.field-input:not([disabled])').waitFor({ state: 'detached' }).catch(() => undefined);
      await primary();
    } else if (b.kind === 'place') {
      // The way that leads on is tried last.
      const order = careful ? [b.expect.length - 1] : b.expect.map((_, i) => i).sort((x, y) => Number(leadsBack(scene, b.expect[y].next, id)) - Number(leadsBack(scene, b.expect[x].next, id)));
      await page.locator('.scene-beat .option-btn').nth(order[Math.min(visit, order.length - 1)]).click();
    } else if (b.kind === 'ask' && b.options) {
      const want = pick?.(b, visit) ?? b.options[visit % b.options.length];
      await page.locator('.scene-beat .option-btn', { hasText: want }).click();
    } else if (b.kind === 'ask' || b.kind === 'note') {
      const right = b.kind === 'note' ? b.answers : b.expect.filter((e) => !e.also).map((e) => fill(e.patterns[0]));
      const tries = careful ? right : [WRONG[b.kind], ...right];
      await page.fill('.scene-beat input.field-input', tries[Math.min(visit, tries.length - 1)]);
      await page.keyboard.press('Enter');
      if (reload && out.reloaded === null && n > 20 && visit === 0) {
        await page.waitForTimeout(400);
        const before = await beatNow();
        await openScene(page, base, scene, []);
        out.reloaded = (await beatNow()) === before ? 'same' : `${before} became ${await beatNow()}`;
      }
    } else await primary();
    await page.waitForTimeout(60);
  }
  if (scene.beats.find((x) => x.id === out.beats.at(-1))?.kind === 'end') {
    await primary();
    await page.waitForSelector('.scene', { state: 'detached' });
    await page.waitForTimeout(400);
    out.done = await page.evaluate(([u, id]) => window.__ls.finished(u, id), [UNIT, scene.id]);
  }
  return out;
}

/** True when `from` can only come back to the beat `to` (a wrong turn). */
function leadsBack(scene, from, to) {
  let at = from;
  for (let n = 0; n < 6; n++) {
    if (at === to) return true;
    const b = scene.beats.find((x) => x.id === at);
    if (b.kind === 'ask') at = b.expect[0].next;
    else if (b.next) at = b.next;
    else return false;
  }
  return false;
}

export async function checkScenes(freshContext, base, shoot, only = scenes.map((s) => s.session)) {
  const one = async (scene) => {
    const ctx = await freshContext({ skipWelcome: true });
    try {
      const page = await ctx.newPage();
      await page.setViewportSize({ width: 360, height: 740 });
      await openScene(page, base, scene, unit.sessions.map((s) => s.n).filter((n) => n < scene.session));
      const r = await playScene(page, base, scene, { shoot });
      return { ...r, ok: r.done && r.reloaded === 'same' && ![r.silent, r.wide, r.noAudio, r.given].some((x) => x.length) };
    } catch (e) {
      return { ok: false, error: String(e).slice(0, 600) };
    } finally {
      await ctx.close();
    }
  };
  const played = scenes.filter((s) => only.includes(s.session));
  const all = await Promise.all(played.map(one));
  return { ok: all.every((r) => r.ok), scenes: Object.fromEntries(played.map((s, i) => [s.id, all[i]])) };
}

export async function checkCarried(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    await openScene(page, base, scenes[0], []);
    const first = await playScene(page, base, scenes[0], { careful: true, reload: false, pick: (b, v) => (b.id === 'choose' ? 'Mariana quiere cambiar la cocina.' : b.options[v === 0 && b.id === 'my-address' ? 1 : v % b.options.length]) });
    await openScene(page, base, scenes[2], [2]);
    const third = await playScene(page, base, scenes[2], { careful: true, reload: false, until: 'told' });
    return { ok: first.done && third.beats.at(-1) === 'told', beats: third.beats };
  } catch (e) {
    return { ok: false, error: String(e).slice(0, 600) };
  } finally {
    await ctx.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
  const only = process.argv.slice(2).map(Number).filter(Boolean);
  const audit = makeAudit(new URL(BASE).origin);
  const browser = await launch();
  const fresh = (o = {}) => newContext(browser, audit, 'scene', o);
  const shoot = (page, name, b) => (b.kind === 'line' && !b.by_ear && !b.setting && b.kind !== 'end' ? undefined : page.screenshot({ path: `artifacts/${name}.png`, fullPage: true }));
  const [r, c] = await Promise.all([checkScenes(fresh, BASE, shoot, only.length ? only : undefined), only.length ? { ok: true } : checkCarried(fresh, BASE)]);
  await browser.close();
  for (const [id, s] of Object.entries(r.scenes)) console.log(id, JSON.stringify({ ...s, beats: s.beats?.length, last: s.beats?.at(-1) }));
  console.log('carried', JSON.stringify(c));
  console.log('ok', r.ok && c.ok, 'errors', JSON.stringify(audit.errors).slice(0, 800));
  process.exit(r.ok && c.ok && !audit.errors.length ? 0 : 1);
}
