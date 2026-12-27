/**
 * The flows of the improvement round of 2026-12-26 (S67 to S76), through the UI:
 * a scene by keyboard, a repair phrase, the close and Today after a scene, a line heard before it is read on a later
 * day, a reload in the middle of a classic lesson, and a long word on its card at 320 px.
 */
import { readFileSync } from 'node:fs';
import { makeDriver } from './driver.mjs';

const unitFile = (id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8'));
const main = (page) => page.evaluate(() => document.querySelector('main')?.innerText ?? '');
const ready = async (page, base, hash) => {
  await page.goto(`${base}?debug=1${hash}`);
  await page.waitForFunction(() => window.__ls !== undefined);
};

/**
 * Plays one scene with right answers. Beats that wait for nothing are passed with Enter from the beat, not from a
 * button. `repairAt`: a typed turn where "No entiendo" is said first. Returns what was seen.
 */
async function playScene(page, base, unit, session, o = {}) {
  const scene = unitFile(unit).play.scenes.find((s) => s.session === session);
  await ready(page, base, `#/unit/${unit}`);
  await page.locator(`.unit-rows [data-session="${session}"]`).getByRole('button', { name: /^Play/ }).click({ timeout: 30_000 });
  await page.waitForSelector('.scene-beat');
  const seen = { enter: 0, answers: 0, heardFirst: [], hiddenWhileHeard: true, repair: null, goal: await page.locator('.scene-goal').count(), ended: false };
  for (let i = 0; i < 300; i++) {
    await page.waitForTimeout(100);
    if (!(await page.locator('.scene-beat').count())) break;
    const id = await page.locator('.scene-beat').getAttribute('data-beat');
    const b = scene.beats.find((x) => x.id === id);
    if (b.kind === 'end') {
      seen.ended = true;
      // The bar lies over the lines to say: it says that more is below, and stops saying so at the end of the page.
      await page.waitForTimeout(300);
      seen.more = { first: await page.locator('.foot.has-more').count() };
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      seen.more.atEnd = await page.locator('.foot.has-more').count();
      await page.locator('main .btn-primary:enabled').last().click();
      break;
    }
    if (b.kind === 'item') {
      if (['choice', 'structured_input'].includes(b.item.type)) await page.locator('.trial .option-btn').filter({ has: page.getByText(b.item.options[b.item.answer], { exact: true }) }).click();
      else if (b.item.type === 'stress_tap') await page.locator('.trial .option-btn').nth(b.item.stressed).click();
      else {
        await page.fill('.trial input.field-input', b.item.answers[0]);
        await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(350);
      await page.locator('main .btn-primary:enabled').last().click();
    } else if ((b.kind === 'ask' && b.options) || b.kind === 'place') {
      seen.answers += 1;
      await page.keyboard.press('1');
    } else if (b.kind === 'ask' || b.kind === 'note') {
      if (o.repairAt === id && !seen.repair) {
        await page.fill('.scene-beat input.field-input', 'No entiendo');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(600);
        seen.repair = { stayed: (await page.locator('.scene-beat').getAttribute('data-beat')) === id, note: await page.locator('.my-line-note').last().textContent().catch(() => null) };
      }
      // S79: after a narration no line stands above the field, and the last one said still comes again.
      if (o.repairAfterTell === id && !seen.repairFar) {
        const before = await page.locator('.scene-beat .bubble').count();
        await page.fill('.scene-beat input.field-input', 'No entiendo');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(600);
        seen.repairFar = {
          stayed: (await page.locator('.scene-beat').getAttribute('data-beat')) === id, before, after: await page.locator('.scene-beat .bubble').count(),
          note: await page.locator('.my-line-note').last().textContent().catch(() => null),
        };
      }
      // S81: digits where the number word is asked for.
      if (o.digitsAt === id && !seen.digits) {
        await page.fill('.scene-beat input.field-input', o.digits);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(600);
        seen.digits = {
          stayed: (await page.locator('.scene-beat').getAttribute('data-beat')) === id, note: await page.locator('.my-line-note').last().textContent().catch(() => null),
          // The note is also said: no clip plays here, and the focus is back in the emptied field.
          spoken: await page.locator('.visually-hidden[role="status"]').first().textContent().catch(() => null),
        };
      }
      seen.answers += 1;
      const right = b.kind === 'note' ? b.answers[0] : b.expect.filter((e) => !e.also)[0].patterns[0].replace('{name}', 'Sam');
      await page.fill('.scene-beat input.field-input', right);
      await page.keyboard.press('Enter');
      if (o.stopAfter === id) {
        await page.waitForFunction((at) => document.querySelector('.scene-beat')?.getAttribute('data-beat') !== at, id, { timeout: 8000 }).catch(() => undefined);
        seen.passed = (await page.locator('.scene-beat').getAttribute('data-beat').catch(() => id)) !== id;
        break;
      }
    } else {
      if (b.kind === 'line' && (await page.locator('.heard-first').count())) {
        seen.heardFirst.push(id);
        if (await page.locator('.bubble .line-es').count()) seen.hiddenWhileHeard = false;
        if (seen.heardFirst.length === 1) await page.waitForSelector('.bubble .line-es', { timeout: 12_000 });
      }
      if (b.kind === 'words') for (const x of await page.locator('.scene-beat .btn-play').all()) await x.click().catch(() => undefined);
      await page.locator('.scene-beat').focus();
      await page.keyboard.press('Enter');
      seen.enter += 1;
    }
  }
  return seen;
}

async function sceneDays(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15_000);
    const first = await playScene(page, base, 'L0-U01', 1, { repairAt: 'say-name', repairAfterTell: 'stop' });
    await page.waitForFunction(() => /Session done/.test(document.querySelector('main')?.innerText ?? ''), null, { timeout: 15_000 });
    const close = await main(page);
    await page.locator('main button', { hasText: 'Done for today' }).click();
    await ready(page, base, '#/today');
    await page.waitForSelector('.today h1');
    await page.waitForTimeout(400);
    const today = await main(page);
    const playNow = await page.locator('.play-now button').count();
    await ready(page, base, '#/practice');
    await page.waitForSelector('.practice h1');
    const practice = await main(page);
    await page.evaluate(() => window.__ls.advanceClock(26 * 3600 * 1000));
    const second = await playScene(page, base, 'L0-U01', 2);
    const out = { first, close: close.slice(0, 220), today: today.slice(0, 260), playNow, practice: practice.slice(0, 120), second: { ...second, heardFirst: second.heardFirst.length } };
    out.ok = first.ended && first.goal === 1 && first.enter > 10 && first.heardFirst.length === 0
      && first.repair?.stayed === true && /Said again/.test(first.repair.note ?? '')
      && first.repairFar?.stayed === true && first.repairFar.before === 0 && first.repairFar.after === 1 && /Said again/.test(first.repairFar.note ?? '')
      && close.includes('Done: The sign') && close.includes('Tomorrow: What is your name?')
      // The close counts every answer of the scene, the bar says when more is under it, and Today says the day is done.
      && first.answers > 1 && close.includes(`${first.answers} answers`) && first.more?.first === 1 && first.more.atEnd === 0
      && today.includes("Today's lesson is done") && today.includes('What is your name?') && playNow === 1 && practice.includes('The sign')
      && second.ended && second.heardFirst.length > 0 && second.hiddenWhileHeard;
    return out;
  } finally {
    await ctx.close();
  }
}

async function reloadMidLesson(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15_000);
    await ready(page, base, '#/today');
    await page.waitForSelector('.choices .btn-main');
    await page.locator('.choices summary').click();
    await page.locator('.choices details button', { hasText: 'The same lesson as exercises' }).click();
    await page.waitForFunction(() => window.__ls.state().session !== null, null, { timeout: 30_000 });
    const driver = makeDriver(page);
    let st = await page.evaluate(() => window.__ls.state());
    for (let i = 0; i < 2000 && st.session && st.session.index < 2; i++) {
      await page.waitForTimeout(30);
      await driver.act();
      st = await page.evaluate(() => window.__ls.state());
    }
    const head = await page.evaluate(() => document.querySelector('.step-header h2')?.textContent ?? null);
    await page.goto('about:blank');
    await ready(page, base, '#/today');
    await page.waitForSelector('.choices .btn-main');
    const button = await page.locator('.choices .btn-main').first().innerText();
    await page.locator('.choices .btn-main').first().click();
    await page.waitForFunction(() => window.__ls.state().session !== null, null, { timeout: 30_000 });
    await page.waitForSelector('.step-header h2');
    const after = await page.evaluate(() => window.__ls.state());
    const head2 = await page.evaluate(() => document.querySelector('.step-header h2')?.textContent ?? null);
    const out = { stepsBefore: st.session.steps, at: st.session.index, head, button, stepsAfter: after.session.steps, head2 };
    out.ok = head !== null && head2 === head && after.session.steps < st.session.steps && button.startsWith('Continue: ');
    return out;
  } finally {
    await ctx.close();
  }
}

/** S80: twelve minutes into a sitting the words step offers a stop at the end of a batch, and "Go on" returns to the step. */
async function stopInWords(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15_000);
    await ready(page, base, '#/today');
    await page.waitForSelector('.choices .btn-main');
    await page.locator('.choices summary').click();
    await page.locator('.choices details button', { hasText: 'The same lesson as exercises' }).click();
    await page.waitForFunction(() => window.__ls.state().session !== null, null, { timeout: 30_000 });
    const driver = makeDriver(page);
    const resting = () => page.evaluate(() => document.querySelector('.step h2')?.textContent === 'A good place to stop.');
    let st = await page.evaluate(() => window.__ls.state());
    let moved = false;
    for (let i = 0; i < 3000 && st.session && st.session.index <= 2 && !(await resting()); i++) {
      // Once the words step has shown its first word, the sitting is made 13 minutes old.
      if (!moved && st.session.index === 2 && (await page.locator('.round span').count())) {
        await page.evaluate(() => window.__ls.advanceClock(13 * 60_000));
        moved = true;
      }
      await page.waitForTimeout(30);
      await driver.act();
      st = await page.evaluate(() => window.__ls.state());
    }
    const out = { moved, at: st.session?.index ?? null, rested: await resting(), line: null, back: false };
    if (out.rested) {
      out.line = await page.evaluate(() => document.querySelector('.step h2 + p')?.textContent ?? null);
      await page.locator('main button', { hasText: 'Go on' }).click();
      // The step is back with its round line, which counts the words from before the stop too.
      await page.waitForSelector('.round span');
      const after = await page.evaluate(() => window.__ls.state());
      out.back = after.session?.index === 2 && (await page.locator('.round span').count()) === 1 && !(await resting());
    }
    out.ok = out.moved && out.rested && /^\d+ of \d+ new words are done\./.test(out.line ?? '') && out.back;
    return out;
  } finally {
    await ctx.close();
  }
}

/** S81: digits where a number word is asked for get a prompt for the word, the turn stays, and the word then passes. */
async function digits(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15_000);
    const seen = await playScene(page, base, 'L0-U05', 1, { digitsAt: 'n-bread', digits: '60 pesos', stopAfter: 'n-bread' });
    const out = { digits: seen.digits ?? null, passed: seen.passed ?? false };
    out.ok = out.digits?.stayed === true && out.digits.note === 'Write the number as a word.' && out.digits.spoken === out.digits.note && out.passed;
    return out;
  } finally {
    await ctx.close();
  }
}

async function longWord(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15_000);
    const out = { widths: {} };
    for (const w of [320, 360, 390]) {
      await page.setViewportSize({ width: w, height: 700 });
      await ready(page, base, '#/today');
      for (let n = 0; !(await page.evaluate(() => window.__ls.wordCards('L0-U06', ['lx.conversacion']))); n++) {
        if (n > 60) throw new Error('the course did not load');
        await page.waitForTimeout(250);
      }
      await page.waitForSelector('.present-es');
      await page.waitForTimeout(250);
      out.widths[w] = await page.evaluate(() => {
        const el = document.querySelector('.present-es');
        const a = el.getBoundingClientRect();
        const b = document.querySelector('.line-play .btn-play')?.getBoundingClientRect();
        return {
          lines: Math.round(a.height / parseFloat(getComputedStyle(el).lineHeight)), under: b ? b.top >= a.bottom - 1 : false,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
    }
    out.ok = Object.values(out.widths).every((x) => x.lines === 1 && x.under && !x.overflow);
    return out;
  } finally {
    await ctx.close();
  }
}

export async function checkRound(freshContext, base) {
  const run = (f) => f(freshContext, base).catch((e) => ({ ok: false, error: String(e?.message ?? e).split('\n')[0] }));
  const [scenes, reload, word, stop, number] = await Promise.all([run(sceneDays), run(reloadMidLesson), run(longWord), run(stopInWords), run(digits)]);
  return { ok: scenes.ok && reload.ok && word.ok && stop.ok && number.ok, scenes, reload, word, stop, number };
}
