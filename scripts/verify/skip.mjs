/**
 * The skip-ahead test (S45, S46) through the UI, each part in a fresh context:
 *   pass     from the welcome: the Pre-A1 block right, a reload in the middle that goes on at the same question, the
 *            first L1 unit right, the second missed; the result names the second unit; "Start here" shows the story so
 *            far and then opens that unit's first lesson; Path and the unit page show the skip, and "Take this unit
 *            from the start" takes it back;
 *   beginner "I don't know" from the start: a few questions, then the first lesson, nothing skipped;
 *   decline  the intro's second button opens the first lesson, and Today no longer offers the test.
 * Every question is answered as the debug hook says the app expects it.
 */
import { readFileSync } from 'node:fs';

const load = (id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8'));
const log = (page) => page.evaluate(async () => {
  const db = await new Promise((res) => { const r = indexedDB.open('learn-spanish-data'); r.onsuccess = () => res(r.result); });
  return new Promise((res) => { const t = db.transaction('events').objectStore('events').getAll(); t.onsuccess = () => res(t.result); });
});
const button = (page, text) => page.locator('main button:not([disabled])', { hasText: text }).first();

async function openTest(page, base) {
  await page.goto(`${base}?debug=1`);
  await page.waitForSelector('.welcome h1', { timeout: 30_000 });
  await button(page, 'I know some Spanish').click({ timeout: 30_000 });
  await page.waitForSelector('main h2', { timeout: 15_000 });
}

/** Wait for a question other than `last`: its id, or null once the result shows. */
async function question(page, last) {
  const h = await page.waitForFunction((k) => {
    if (document.querySelector('.btn-col')) return { id: null };
    const now = window.__ls.state().trial?.key;
    return now && now !== k && !document.querySelector('.actions') ? { id: now } : false;
  }, last, { timeout: 15_000 });
  return (await h.jsonValue()).id;
}

/** Answer question `id`, on screen, right or with "I don't know"; returns the unit it came from. */
async function answer(page, units, id, right) {
  const item = units.flatMap((u) => u.check.items).find((i) => i.id === id);
  if (!item) throw new Error(`no check item for trial ${id}`);
  if (!right) await button(page, "I don't know").click();
  else if (item.answers) {
    await page.fill('.trial input.field-input', item.answers[0]);
    await page.keyboard.press('Enter');
  } else {
    // Options change place (S35): the place of the right one comes from the hook.
    const expected = await page.evaluate(() => window.__ls.answer());
    if (expected?.kind !== 'option') throw new Error(`no option for ${id}: ${JSON.stringify(expected)}`);
    await page.click(`.trial .options li:nth-child(${expected.index + 1}) .option-btn`);
  }
  await page.waitForSelector('.actions .btn-primary', { timeout: 10_000 });
  const tone = await page.locator('.feedback').getAttribute('class');
  const extras = await page.locator('.actions button', { hasText: 'Too easy' }).count();
  return { id, unit: id.split('.')[1], right: (tone ?? '').includes('tone-correct'), extras };
}
const next = (page) => page.click('.actions .btn-primary');

export async function checkSkip(freshContext, base, onScreen = async () => undefined) {
  const course = JSON.parse(readFileSync('content/course.json', 'utf8'));
  const order = course.stages.flatMap((s) => s.units);
  const units = ['L0-U01', 'L0-U02', 'L0-U03', 'L0-U04', 'L0-U05', 'L0-U06', 'L1-U01', 'L1-U02', 'L1-U03'].map(load);
  const start = units.find((u) => u.id === 'L1-U02');
  const out = { pass: { asked: [] }, beginner: {}, decline: {} };

  const ctx = await freshContext();
  try {
    const o = out.pass;
    const page = await ctx.newPage();
    await openTest(page, base);
    await onScreen(page, 'skip-intro');
    await button(page, 'Start the check').click();
    let last = null;
    for (let i = 0; i < 40; i++) {
      const at = await question(page, last);
      if (!at) break;
      last = at;
      if (o.asked.length === 12) o.progress = ((await page.locator('.skip-progress').textContent()) ?? '').trim();
      const a = await answer(page, units, at, at.split('.')[1] !== start.id);
      o.asked.push(a);
      if (i === 0) await onScreen(page, 'skip-question');
      await next(page);
      if (i === 5) {
        // Leave by reloading the page: the log alone must bring the same question back.
        const before = await question(page, at);
        await page.goto(`${base}?debug=1#/today`);
        await page.reload();
        await button(page, 'Continue the check').click({ timeout: 30_000 });
        o.resumed = (await question(page, null)) === before;
      }
    }
    const heading = ((await page.locator('main h2').first().textContent()) ?? '').trim();
    o.result = heading;
    o.buttons = await page.locator('.btn-col button').allTextContents();
    o.nothingYet = !(await log(page)).some((e) => e.type === 'step' && e.context === 'placeout' && e.completed);
    await onScreen(page, 'skip-result');
    await button(page, 'Start here').click();
    await page.waitForSelector('main h2:has-text("The story so far")', { timeout: 10_000 });
    o.recaps = await page.locator('main .card p').count();
    await onScreen(page, 'skip-recap');
    await button(page, 'Start the lesson').click();
    await page.waitForFunction(() => { const s = window.__ls.state().session; return s && s.step !== 'skip'; }, undefined, { timeout: 15_000 });
    const all = await log(page);
    o.skipped = [...new Set(all.filter((e) => e.type === 'step' && e.context === 'placeout' && e.completed && e.unit).map((e) => e.unit))];
    o.graded = all.filter((e) => e.type === 'review' && e.context === 'placeout' && e.cards.length).length;
    o.planned = await page.evaluate(() => window.__ls.planSteps());
    o.ended = all.filter((e) => e.type === 'session_end' && e.completed).length;
    await page.evaluate(() => { location.hash = '#/today'; });
    await page.waitForSelector('.choices button');
    o.today = await page.locator('.choices button').allTextContents();
    await page.click('.tabbar a[href="#/path"]');
    await page.waitForSelector('.path-unit');
    o.path = await page.locator('.path-unit .path-state').allTextContents();
    await onScreen(page, 'skip-path');
    await page.evaluate(() => { location.hash = '#/unit/L1-U01'; });
    await button(page, 'Take this unit from the start').click({ timeout: 10_000 });
    // Taken back: lesson 1 is offered again (as its scene, where the unit has scenes) and the offer to take it back is gone.
    const first = page.locator('main li[data-session="1"] button', { hasText: /Start lesson 1|Play the scene(?! again)/ });
    await first.first().waitFor({ timeout: 10_000 }).catch(() => undefined);
    o.takenBack = (await first.count()) > 0 && (await button(page, 'Take this unit from the start').count()) === 0;
    o.ok = o.asked.every((a) => a.extras === 0 && a.right === (a.unit !== start.id)) && o.resumed === true && o.nothingYet
      && heading.includes(start.title) && o.buttons.length === 3 && o.recaps === 7
      && o.skipped.length === 7 && o.skipped.every((u) => order.indexOf(u) < order.indexOf(start.id)) && o.graded === 0
      // The session planned after the skip holds the first lesson of that unit: its scene, where the unit has scenes.
      && (o.planned.includes('unit') || o.planned.includes('scene')) && !o.today.some((x) => /Find where|Continue the check/.test(x))
      && o.path.filter((x) => x.startsWith('Skipped')).length === 7 && o.path[7]?.startsWith('You are here') && o.takenBack;
  } catch (e) {
    out.pass.error = String(e?.message ?? e).split('\n')[0];
  } finally {
    await ctx.close();
  }

  const first = async (part, f) => {
    const c = await freshContext();
    const o = out[part];
    try {
      const page = await c.newPage();
      await openTest(page, base);
      await f(page, o);
      await page.waitForFunction(() => { const s = window.__ls.state().session; return s && (s.step === 'scene' || s.step === 'unit'); }, undefined, { timeout: 15_000 });
      o.skipped = (await log(page)).filter((e) => e.type === 'step' && e.context === 'placeout' && e.completed).length;
      await page.evaluate(() => { location.hash = '#/today'; });
      await page.waitForSelector('.choices button');
      o.today = await page.locator('.choices button').allTextContents();
      o.ok = o.skipped === 0 && !o.today.some((x) => /Find where|Continue the check/.test(x)) && (o.asked ?? 1) <= 4;
    } catch (e) {
      o.error = String(e?.message ?? e).split('\n')[0];
    } finally {
      await c.close();
    }
  };
  await Promise.all([
    first('beginner', async (page, o) => {
      await button(page, 'Start the check').click();
      o.asked = 0;
      let last = null;
      for (let i = 0; i < 10; i++) {
        const at = await question(page, last);
        if (!at) break;
        last = at;
        await answer(page, units, at, false);
        o.asked += 1;
        await next(page);
      }
      await button(page, 'Start here').click();
    }),
    first('decline', async (page) => button(page, 'Start from the first lesson').click()),
  ]);
  out.ok = out.pass.ok === true && out.beginner.ok === true && out.decline.ok === true;
  return out;
}
