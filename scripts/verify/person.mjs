/**
 * "Practise with a person" and the end of the written course:  node scripts/verify/person.mjs  (needs npm run preview).
 * A new learner sees the pack of a unit (L1-U05 unless named) locked. With every written unit done, the unit page opens it: the model
 * introduction with the learner's name, the questions with their clips, the partner card, a recorded take whose
 * length is told afterwards, and the partner's ratings saved as one event. Today then says that every written lesson
 * is done and what to do next, and Path marks where the course is written to.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';

const packOf = (id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')).prep_pack;
const course = JSON.parse(readFileSync('content/course.json', 'utf8'));
const written = new Set(readdirSync('content/units').filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', '')));
const order = course.stages.flatMap((s) => s.units).filter((id) => written.has(id));
/** Every written unit with a pack, in course order. Today offers the newest. */
export const PACK_UNITS = order.filter(packOf);

const go = (page, hash) => page.evaluate((h) => { location.hash = h; }, hash);
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

export async function checkPerson(freshContext, base, shoot = async () => undefined, UNIT = 'L1-U05') {
  const pack = packOf(UNIT);
  const ctx = await freshContext({ skipWelcome: true, permissions: ['microphone'] });
  const out = {};
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1#/unit/${UNIT}`);
    await page.waitForSelector('.unit-page h1', { timeout: 30_000 });
    out.lockedOnUnit = (await page.locator('.person-offer a').count()) === 0 && (await page.locator('.person-offer').innerText()).includes('once the lessons of this unit are done');
    await go(page, `#/person/${UNIT}`);
    await page.waitForSelector('.person h1');
    out.lockedByLink = (await page.locator('.person .card').count()) === 0;

    await page.waitForFunction((ids) => window.__ls.completeUnits(ids).then((n) => n === ids.length), order, { polling: 500 });
    const before = await page.evaluate(() => window.__ls.state().events);
    await go(page, `#/unit/${UNIT}`);
    await page.locator('.person-offer a').click();
    await page.waitForSelector('.person-intro');
    out.goals = (await page.locator('.person .candos li').count()) === pack.cando.length;
    out.intro = /me llamo Sam/i.test(await page.locator('.person-intro').innerText());
    // The model introduction can be heard (open item 18a), and a learner called Sam is told nothing about the name.
    await page.locator('.person-intro > .btn-play').waitFor({ timeout: 10_000 });
    out.introClip = (await page.locator('.person-intro .says-name').count()) === 0;
    out.questions = (await page.locator('.person-questions li').count()) === pack.questions_es.length;
    out.questionClips = await page.locator('.person-questions .btn-play').count();
    out.chunks = (await page.locator('.person-chunks li').count()) === pack.chunks.length;
    out.card = (await page.locator('.person-card blockquote').innerText()).trim() === pack.partner_card_en;
    out.takes = await page.locator('.person-take').count();

    // One take: record, stop, and the screen tells how long it was (no countdown while recording).
    const take = page.locator('.person-take').first();
    await take.getByRole('button', { name: 'Record', exact: true }).click();
    await take.getByRole('button', { name: 'Stop', exact: true }).waitFor({ timeout: 10_000 });
    out.noCountdown = !/\d/.test(await take.locator('.rec-live').innerText());
    await page.waitForTimeout(2200);
    await take.getByRole('button', { name: 'Stop', exact: true }).click();
    await take.locator('.fb-note').waitFor({ timeout: 10_000 });
    out.took = await take.locator('.fb-note').innerText();
    out.tookOk = /^That took [23] seconds\. The aim was about 60 seconds\.$/.test(out.took) || out.took === 'Said without a recording.';

    // The ratings: nothing can be saved without the minutes; then one event.
    const save = page.getByRole('button', { name: 'Save this conversation' });
    out.saveWaits = await save.isDisabled();
    await page.fill('#person-minutes', '12');
    await page.locator('.person-scale').getByRole('button', { name: '6', exact: true }).click();
    await page.locator('.person-log').getByRole('button', { name: 'Yes', exact: true }).click();
    await page.fill('#person-switches', '3');
    await shoot(page, 'person');
    out.wide = await wide(page);
    await save.click();
    await page.getByText('Saved. It counts as speaking time under Me.').waitFor({ timeout: 10_000 });
    out.logged = (await page.locator('.person-log').innerText()).includes('1 conversation saved from this pack.');
    const after = await page.evaluate(() => window.__ls.state().events);
    // The take is one event of spoken output and the ratings are one conversation event.
    out.twoEvents = after - before === 2;

    await go(page, '#/today');
    await page.waitForSelector('.course-end', { timeout: 30_000 });
    const end = await page.locator('.course-end').innerText();
    out.end = end.includes('You have done every lesson that is written.') && end.includes(`${order.length} units`)
      && (await page.locator(`.course-end a[href="#/person/${PACK_UNITS.at(-1)}"]`).count()) === 1;
    const todayText = await page.locator('.today').innerText();
    // Not "Nothing new is planned", and not the goals of unit 1 as if they lay ahead.
    out.noNothing = !todayText.includes('Nothing new is planned') && !todayText.includes('Goals in this unit');
    await shoot(page, 'today-end');
    out.wideToday = await wide(page);

    await go(page, '#/path');
    await page.waitForSelector('.path-units');
    out.pathMark = (await page.locator('.path-written').count()) === 1
      && (await page.locator('.path-unit:has(.path-written) a').getAttribute('href')) === `#/unit/${order[order.length - 1]}`;

    // Another name: the text shows it, the same clip plays, and the screen says what the voice says instead.
    await go(page, '#/settings');
    await page.fill('#settings-name', 'Kim');
    await page.locator('#settings-name').press('Enter');
    await page.getByText('Name saved.').waitFor({ timeout: 10_000 });
    await go(page, `#/person/${UNIT}`);
    await page.waitForSelector('.person-intro');
    await page.locator('.person-intro > .btn-play').waitFor({ timeout: 10_000 });
    out.named = /me llamo Kim/i.test(await page.locator('.person-intro').innerText())
      && (await page.locator('.person-intro .says-name').innerText()) === 'The voice says Sam where your name goes.';
    await page.locator('.person-intro > .btn-play').click();
    await page.locator('.person-intro > .btn-play.is-playing').waitFor({ timeout: 10_000 });
    out.namedPlays = true;

    out.ok = out.introClip && out.named && out.namedPlays && out.lockedOnUnit && out.lockedByLink && out.intro && out.goals && out.questions && out.questionClips === pack.questions_es.length && out.chunks && out.card
      && out.takes === 4 && out.noCountdown && out.tookOk && out.saveWaits && !out.wide && out.logged && out.twoEvents && out.end && out.noNothing && !out.wideToday && out.pathMark;
  } catch (e) {
    out.ok = false;
    out.error = String(e).slice(0, 600);
  } finally {
    await ctx.close();
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
  const audit = makeAudit(new URL(BASE).origin);
  const browser = await launch(['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']);
  let n = 0;
  const r = await checkPerson((o = {}) => newContext(browser, audit, `person${++n}`, o), BASE, (page, name) => page.screenshot({ path: `artifacts/${name}.png`, fullPage: true }), process.argv[2]);
  await browser.close();
  console.log(JSON.stringify(r, null, 1), 'errors', JSON.stringify(audit.errors).slice(0, 800));
  process.exit(r.ok && !audit.errors.length ? 0 : 1);
}
