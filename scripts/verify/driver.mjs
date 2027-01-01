/**
 * Drives the app through its UI the way a learner does (verify-browser step 2): trials through the debug hook's
 * `answer()`, story scenes by tapping Play once and waiting for the lines to end, dialogue turns through
 * `__ls.turn()`. One deliberate wrong typed answer, twice on the same trial (prompt, then the model with audio), and
 * one distractor tapped in a scripted dialogue. `onScreen(kind)` is called at screens worth a screenshot.
 */

/** Words of the answered options that break across two lines: the mark beside an option must not squeeze its text. Read at 320 px. */
export async function brokenOptionWords(page) {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 320, height: size.height });
  const found = await page.evaluate(() => {
    const out = [];
    const walk = document.createTreeWalker(document.querySelector('.trial .options') ?? document.createElement('ol'), NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      for (const m of n.data.matchAll(/[\p{L}\p{N}]+/gu)) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        if (new Set([...r.getClientRects()].filter((b) => b.width > 0).map((b) => Math.round(b.top))).size > 1) out.push(m[0]);
      }
    }
    return { marked: document.querySelectorAll('.trial .option-mark').length > 0, out };
  });
  await page.setViewportSize(size);
  return found;
}

export function makeDriver(page, onScreen = async () => undefined) {
  const flags = { wrong: 0, wrongKey: null, distractor: false, again: false, en: false, recorded: 0, frames: [], marked: 0, broken: [] };
  /** Visits per dialogue turn, to tap a turn's own lines in rotation */
  const visits = new Map();
  const visible = async (sel) => {
    try {
      const l = page.locator(sel).first();
      return (await l.count()) > 0 && (await l.isVisible()) && (await l.isEnabled({ timeout: 300 }));
    } catch {
      return false; // detached while checking
    }
  };
  const clickText = async (text, scope = 'main') => {
    try {
      const b = page.locator(`${scope} button:not([disabled])`, { hasText: new RegExp(`^\\W*${text}$`) }).first();
      if ((await b.count()) && (await b.isVisible())) {
        await b.click({ timeout: 3000 });
        return true;
      }
    } catch {
      // detached while clicking: the next pass sees the new screen
    }
    return false;
  };

  async function storyScene() {
    if (!(await clickText('Play', '.player-controls')) && !(await clickText('Play on', '.player-controls'))) return false;
    await onScreen('story');
    for (let k = 0; k < 480; k++) {
      await page.waitForTimeout(250);
      if (!flags.en && (await visible('.line-list .line:first-child .btn-small[aria-pressed]'))) {
        flags.en = true;
        await page.click('.line-list .line:first-child .btn-small[aria-pressed]');
        await page.locator('.line-list .line:first-child .tok').first().click();
      }
      const cont = page.locator('.story > button.btn-primary, .story .btn-row > button.btn-primary', { hasText: 'Continue' }).first();
      if ((await cont.count()) && (await cont.isEnabled())) return true;
    }
    throw new Error('story scene did not finish playing within 2 minutes');
  }

  async function dialogueAct() {
    if (await visible('button:has-text("Start the conversation")')) {
      await page.locator('button:has-text("Start the conversation")').click();
      return true;
    }
    if (await visible('.talk-intro')) {
      if (await visible('.talk-intro input.field-input')) await page.fill('.talk-intro input.field-input', 'Alex');
      await clickText('Start', '.talk-intro');
      return true;
    }
    if (await visible('.talk-end')) {
      await onScreen('dialogue-end');
      await clickText('Continue', '.talk-end');
      return 'end';
    }
    if (await visible('.recast .option-btn')) {
      await page.click('.recast .option-btn');
      return true;
    }
    if (await visible('.talk-partner.is-current')) {
      for (let k = 0; k < 32; k++) {
        await page.waitForTimeout(250);
        if (!(await visible('.talk-partner.is-current'))) return true;
      }
      await clickText('Continue', '.talk-partner.is-current');
      return true;
    }
    const turn = await page.evaluate(() => window.__ls.turn());
    if (!turn) return false;
    await onScreen('dialogue');
    if (turn.level === 'scripted') {
      // The turn's own lines, the model first, one per visit: an information gap comes back to its question turn
      // until every question was asked ("where is the milk?", "where are the tortillas?", "that's all"), and a turn
      // may list a line that is wrong on purpose ("¿En el pasillo doce?" after "pasillo dos"), so the model goes first.
      const own = turn.options.map((o, k) => ({ o, k })).filter((x) => !x.o.distractor)
        .sort((a, b) => Number(b.o.text === turn.model) - Number(a.o.text === turn.model));
      const seen = visits.get(turn.node) ?? 0;
      visits.set(turn.node, seen + 1);
      let i = own.length ? own[seen % own.length].k : 0;
      const d = turn.options.findIndex((o) => o.distractor);
      if (!flags.distractor && d >= 0) {
        flags.distractor = true;
        i = d;
      }
      await page.click(`.turn .options li:nth-child(${i + 1}) .option-btn`);
      return true;
    }
    // With keywords or no hints the model is typed. On a later visit to the same turn (an information gap comes
    // back to its question turn), the lines are shown instead, and the next of the turn's own lines is tapped.
    if ((visits.get(turn.node) ?? 0) > 0 && (await clickText('Show options', '.turn'))) return true;
    visits.set(turn.node, (visits.get(turn.node) ?? 0) + 1);
    await page.fill('.turn input.field-input', turn.model);
    await page.keyboard.press('Enter');
    return true;
  }

  async function typedAnswer(ans, key, kind) {
    // One deliberate wrong typed answer, twice on one trial: the prompt, then the model with its audio (step 2).
    // Only on an item with the typed ladder, never in the words step: wrong answers there would pause new words
    // through the accuracy band (MEM-23) and leave the session's words step open.
    const ladder = kind === 'item' && (await visible('.trial .typed input.field-input'));
    if (flags.wrong < 2 && (flags.wrongKey === key || (flags.wrongKey === null && ladder))) {
      flags.wrongKey = key;
      flags.wrong += 1;
      await page.fill('.trial input.field-input', 'zzzz');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      await onScreen(flags.wrong === 1 ? 'feedback-prompt' : 'feedback');
      return true;
    }
    await page.fill('.trial input.field-input', ans.text);
    await page.keyboard.press('Enter');
    return true;
  }

  async function trialAct(key, kind) {
    if (await visible('.actions .btn-primary')) {
      await page.click('.actions .btn-primary');
      return true;
    }
    if (key && flags.frames.at(-1)?.key !== key) {
      flags.frames.push(await page.evaluate((k) => {
        const text = (sel) => document.querySelector(sel)?.textContent.trim() ?? null;
        return { key: k, task: text('.trial .task-kind'), how: text('.trial .task span:last-child'), round: text('.round b'), foots: document.querySelectorAll('.trial .foot').length };
      }, key));
    }
    await onScreen('exercise');
    if (await clickText('Record', '.trial')) {
      await page.waitForTimeout(700);
      await clickText('Stop', '.trial');
      flags.recorded += 1;
      return true;
    }
    const ans = await page.evaluate(() => window.__ls.answer());
    if (ans && ans.kind === 'option' && (await visible(`.trial .options li:nth-child(${ans.index + 1}) .option-btn`))) {
      await page.click(`.trial .options li:nth-child(${ans.index + 1}) .option-btn`);
      const words = await brokenOptionWords(page);
      if (words.marked) flags.marked += 1;
      flags.broken.push(...words.out);
      return true;
    }
    if (ans && ans.kind === 'text') {
      if (await visible('.trial input.field-input')) return typedAnswer(ans, key, kind);
      // The whole text first: "I" (yo) also stands inside other options, and a word missed three times never closes its batch.
      const open = page.locator('.trial .option-btn:not([disabled])');
      const whole = (await open.locator('.option-body').allTextContents()).findIndex((x) => x.trim() === ans.text.trim());
      const opt = whole >= 0 ? open.nth(whole) : open.filter({ hasText: ans.text }).first();
      if (await opt.count()) {
        await opt.click();
        return true;
      }
      if (await visible('.stepper-value')) {
        for (let k = 1; k < Number(ans.text); k++) await page.click('button[aria-label="One more"]');
        return clickText('Check');
      }
      if (await visible('.letters .gap')) {
        let at = -1;
        for (const w of ans.text.split(/\s+/).slice(0, -1)) {
          at += [...w.replace(/[^\p{L}]/gu, '')].length;
          await page.click(`.letters .letter-wrap:nth-child(${at + 1}) .gap`);
        }
        return clickText('Check');
      }
      if (await visible('.chips .gap')) {
        const chips = await page.$$eval('.chips .chip', (cs) => cs.map((c) => c.textContent.toLowerCase()));
        const [a, b] = ans.text.toLowerCase().split(' ');
        const i = chips.findIndex((c, k) => c === a && chips[k + 1] === b);
        await page.click(`.chips .letter-wrap:nth-child(${i + 1}) .gap`);
        return clickText('Check');
      }
    }
    for (const label of ['Ready', 'I said it', 'Show the model', 'Said it', 'Got it across', 'Check', 'Continue']) {
      if (await clickText(label, '.trial')) return true;
    }
    if (await visible('.trial .options li:first-child .option-btn')) {
      await page.click('.trial .options li:first-child .option-btn');
      return true;
    }
    return false;
  }

  async function act() {
    const st = await page.evaluate(() => window.__ls.state());
    if (await visible('.prediction .option-btn')) {
      await page.click('.prediction .option-btn');
      return true;
    }
    if (await visible('.branch .option-btn')) {
      await page.click('.branch .option-btn');
      return true;
    }
    if (await visible('.player-controls')) {
      if (await storyScene()) {
        if (!flags.again && (await clickText('Try the other choice'))) {
          flags.again = true;
          return true;
        }
        await clickText('Continue', '.story');
        return true;
      }
    }
    const d = await dialogueAct();
    if (d) return d;
    if (st.trial && (await trialAct(st.trial.key, st.trial.kind))) return true;
    for (const label of ['Skip for now', 'Continue']) if (await clickText(label)) return true;
    return trialAct(null, null);
  }

  return {
    flags,
    visible,
    clickText,
    /** One step on screen (a tap, a choice or an answer); false when nothing was found to do. */
    act,
    /** Run the session on screen to its close; `onClose` answers what the close offers; returns once "Done for today" was tapped. */
    async runSession(onClose) {
      for (let i = 0; i < 2000; i++) {
        await page.waitForTimeout(40);
        if (await visible('.btn-primary:has-text("Done for today")')) {
          await onScreen('close');
          if (onClose) await onClose();
          await clickText('Done for today');
          return;
        }
        await act();
      }
      throw new Error(`session did not reach "Done for today": ${JSON.stringify(await page.evaluate(() => window.__ls.state()))}`);
    },
  };
}
