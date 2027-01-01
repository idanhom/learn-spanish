/**
 * The errand step of the first errand unit (S42 to S44), walked through the real lesson in a fresh context: every
 * unit before it is marked done (sessions, checks, last re-encounters), the unit's own sessions before the last one
 * are marked done, and the last session runs through the UI up to its errand step. Then:
 *   byEar       the by-ear part plays a clip for each staff answer and offers 3 options;
 *   card        the conversation's before-run screen shows its card, open (none where the plan has none), with the errand note;
 *   hidden      the partner's first line is heard and not shown;
 *   showText    "Show text" brings the partner's text back;
 *   correction  the wrong fact said back leads to the partner's correction, and back to the same turn;
 *   nextTurn    the right fact said back leads on to the next turn.
 * It passes only once the unit's audio exists: without clips the by-ear part plays nothing.
 */
import { readFileSync } from 'node:fs';
import { makeDriver } from './driver.mjs';
import { openClassic } from './flows.mjs';

const DAY = 86_400_000;
/** Errand conversations planned without a card (content/plan/A1.1.json, L1-U10: the learner says only taught words).
 *  None may show there; every other unit must have its card. */
const NO_CARD = new Set(['L1-U10']);
const norm = (s) => (s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-zñ0-9]+/gu, ' ').trim();
const holds = (text, pattern) => ` ${norm(text)} `.includes(` ${norm(pattern)} `);

/** The errand step of a unit's last session, and the say-back turn of its first conversation. */
function errandStep(unit) {
  const last = Math.max(...unit.sessions.map((s) => s.n));
  const ear = unit.activities.find((a) => a.kind === 'pretask' && a.errand && a.session === last);
  const talk = unit.activities.find((a) => a.kind === 'task' && a.errand && a.session === last && a.dialogue !== unit.anchor_task.dialogue);
  const dlg = unit.dialogues.find((d) => d.id === talk?.dialogue);
  const node = (id) => dlg.nodes.find((n) => n.id === id);
  const echo = dlg.nodes.find((n) => n.learner && n.expect.some((e) => e.sets?.length) && n.expect.some((e) => !e.sets?.length && e.feedback_en && node(e.next)?.negotiation));
  const right = echo.expect.find((e) => e.sets?.length);
  const wrong = echo.expect.find((e) => !e.sets?.length && e.feedback_en && node(e.next)?.negotiation);
  const lineFor = (intent, other) => echo.support.scripted.find((t) => intent.patterns.some((p) => holds(t, p)) && !other.patterns.some((p) => holds(t, p)));
  let after = node(right.next);
  const confirm = after;
  while (after && !after.learner && after.next) after = node(after.next);
  const first = node(dlg.start);
  const ask = dlg.nodes.find((n) => n.learner);
  return {
    last, ear, talk, dlg, echo, ask, first,
    factLine: dlg.nodes.find((n) => n.next === echo.id && !n.learner),
    rightLine: lineFor(right, wrong), wrongLine: lineFor(wrong, right),
    correction: node(wrong.next), confirm, nextTurn: after,
  };
}

export async function checkErrand(freshContext, base, unitId = 'L1-U07') {
  const course = JSON.parse(readFileSync('content/course.json', 'utf8'));
  const unit = JSON.parse(readFileSync(`content/units/${unitId}.json`, 'utf8'));
  const order = course.stages.flatMap((s) => s.units);
  const earlier = order.slice(0, order.indexOf(unitId));
  const step = errandStep(unit);
  const out = { unit: unitId, byEar: [], ear: step.ear.title_en, conversation: step.dlg.id };
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    const turn = () => page.evaluate(() => window.__ls.turn());
    const header = async () => ((await page.locator('.step-header h2').first().textContent({ timeout: 500 }).catch(() => '')) ?? '').trim();
    const partnerTexts = () => page.locator('.talk-run .talk-partner .line-es').allTextContents();
    // A partner line moves on when its clip ends; with no clip it waits for Continue.
    const nudge = async () => {
      const cont = page.locator('.talk-partner.is-current button.btn-primary', { hasText: 'Continue' });
      if (await cont.count()) await cont.first().click({ timeout: 2000 }).catch(() => undefined);
    };
    const untilTurn = async (nodeId) => {
      for (let k = 0; k < 120; k++) {
        if ((await turn())?.node === nodeId) return true;
        if (k % 32 === 31) await nudge();
        await page.waitForTimeout(250);
      }
      return false;
    };
    const untilPartner = async (es) => {
      for (let k = 0; k < 120; k++) {
        if ((await partnerTexts()).some((t) => norm(t) === norm(es))) return true;
        if (k % 32 === 31) await nudge();
        await page.waitForTimeout(250);
      }
      return false;
    };
    // A ready line of the turn on screen, found by its text among the options as shown (they are shuffled).
    const tap = async (text) => {
      // The turn is cleared for a moment when the conversation goes back to it, so wait for the line itself.
      let options = [];
      let i = -1;
      for (let k = 0; k < 60 && i < 0; k++) {
        if (k) await page.waitForTimeout(250);
        options = (await turn())?.options ?? [];
        i = options.findIndex((o) => norm(o.text) === norm(text));
      }
      if (i < 0) throw new Error(`no ready line "${text}" on the turn: ${options.map((o) => o.text).join(' | ')}`);
      await page.click(`.turn .options li:nth-child(${i + 1}) .option-btn`, { timeout: 5000 });
    };

    // Everything before the unit done, its re-encounter windows closed, the unit's sessions done but the last.
    await page.goto(`${base}?debug=1#/today`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    await page.evaluate((ids) => window.__ls.completeUnits(ids), earlier);
    await page.evaluate((ms) => window.__ls.advanceClock(ms), DAY * 36);
    await page.evaluate((ids) => window.__ls.completeReencounters(ids), earlier);
    await page.evaluate(([id, ns]) => window.__ls.completeSessions(id, ns), [unit.id, unit.sessions.map((s) => s.n).filter((n) => n !== step.last)]);
    await page.evaluate((ms) => window.__ls.advanceClock(ms), DAY * 1.05);
    await page.evaluate((ids) => window.__ls.completeReencounters(ids), [unit.id]);
    await page.click('.tabbar a[href="#/path"]');
    await page.click('.tabbar a[href="#/today"]');
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    const title = unit.sessions.find((s) => s.n === step.last).title_en;
    if (unit.play) {
      // Today offers the scene; the lesson that holds the errand step is its classic form (S75).
      out.lesson = `${title} (as exercises)`;
      await openClassic(page);
    } else {
      const lesson = page.locator('.choices button', { hasText: title }).first();
      out.lesson = ((await lesson.textContent({ timeout: 5000 }).catch(() => '')) ?? '').trim();
      await lesson.click();
    }
    await page.waitForSelector('.session', { timeout: 15_000 });

    // The lesson as a learner walks it, up to the errand step's by-ear part.
    const driver = makeDriver(page);
    out.reached = false;
    for (let i = 0; i < 4000 && !out.reached; i++) {
      if ((await header()) === step.ear.title_en) out.reached = true;
      else {
        await driver.act();
        await page.waitForTimeout(40);
      }
    }
    if (!out.reached) throw new Error(`the lesson did not reach "${step.ear.title_en}": ${JSON.stringify(await page.evaluate(() => window.__ls.state()))}`);

    // By ear: each staff answer plays and offers 3 options.
    // A step's trial key is "<prefix><item id>#<place>" (src/planner/run.ts).
    const onItem = (id) => page.evaluate((x) => (window.__ls.state().trial?.key ?? '').includes(`${x}#`), id);
    for (const item of step.ear.items) {
      await page.waitForFunction((x) => (window.__ls.state().trial?.key ?? '').includes(`${x}#`), item.id, { timeout: 15_000 });
      const before = (await page.evaluate(() => window.__ls.clips())).length;
      const options = await page.locator('.trial .options li').count();
      const heard = () => page.evaluate(([n, t]) => window.__ls.clips().slice(n).some((c) => c.text === t), [before, item.audio_es]);
      let played = await page.waitForFunction(([n, t]) => window.__ls.clips().slice(n).some((c) => c.text === t), [before, item.audio_es], { timeout: 4000 })
        .then(() => true).catch(() => false);
      if (!played) {
        const play = page.locator('.trial .btn-play').first();
        if (await play.count()) await play.click({ timeout: 2000 }).catch(() => undefined);
        await page.waitForTimeout(3000);
        played = await heard();
      }
      out.byEar.push({ item: item.id, options, played });
      for (let k = 0; k < 40 && (await onItem(item.id)); k++) {
        await driver.act();
        await page.waitForTimeout(80);
      }
    }
    // Any feedback left on screen, up to the conversation's before-run screen.
    for (let k = 0; k < 40 && !(await driver.visible('.talk-intro')); k++) {
      await driver.act();
      await page.waitForTimeout(80);
    }

    // The card, open before the run, and the note that the lines are heard.
    await page.waitForSelector('.talk-intro', { timeout: 15_000 });
    const cardWords = await page.locator('.talk-intro details.word-card[open] .word-card-es').allTextContents();
    out.card = { shown: cardWords, expected: (step.dlg.card ?? []).map((c) => c.es) };
    out.card.ok = NO_CARD.has(unitId)
      ? out.card.expected.length === 0 && cardWords.length === 0
      : out.card.expected.length > 0 && out.card.expected.every((w) => cardWords.some((t) => t.trim() === w));
    out.errandNote = (await page.locator('.talk-intro .note-block', { hasText: 'heard, not shown' }).count()) > 0;
    await page.locator('.talk-intro button.btn-primary').click();

    // Hidden at the start: the first partner line is said with no text. Answer the first turn with its model.
    out.hidden = await untilTurn(step.ask.id) && (await page.locator('.talk-run .talk-partner .line-es').count()) === 0
      && (await page.locator('.talk-run .talk-partner', { hasText: 'Text hidden' }).count()) > 0;
    await tap(step.ask.model_es);

    // "Show text" on the line with the fact brings the text back.
    const show = page.locator('.talk-partner.is-current button', { hasText: 'Show text' });
    await show.first().waitFor({ timeout: 10_000 }).catch(() => undefined);
    out.showTextOffered = (await show.count()) > 0;
    if (out.showTextOffered) await show.first().click({ timeout: 2000 }).catch(() => undefined);
    out.showText = out.showTextOffered && (await untilPartner(step.factLine.es));

    // The wrong fact said back: the correction, then the same turn again.
    out.echoTurn = await untilTurn(step.echo.id);
    const said = (await partnerTexts()).length;
    await tap(step.wrongLine);
    out.correction = await untilPartner(step.correction.es) && (await partnerTexts()).length > said;
    out.backToTurn = await untilTurn(step.echo.id);

    // The right fact: the confirmation, then the next turn.
    await tap(step.rightLine);
    out.confirmed = await untilPartner(step.confirm.es);
    out.nextTurn = await untilTurn(step.nextTurn.id);
    out.lines = { wrong: step.wrongLine, right: step.rightLine, correction: step.correction.es, next: step.nextTurn.id };

    out.ok = out.byEar.length >= 3 && out.byEar.every((x) => x.options === 3 && x.played) && out.card.ok && out.errandNote && out.hidden
      && out.showText && out.correction && out.backToTurn && out.confirmed && out.nextTurn;
    return out;
  } catch (e) {
    // Keep what was seen before the failure in the report.
    out.ok = false;
    out.error = String(e?.message ?? e).split('\n')[0];
    return out;
  } finally {
    await ctx.close();
  }
}
