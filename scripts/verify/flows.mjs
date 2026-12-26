/**
 * verify-browser flows besides the session: the first-launch welcome, reload persistence (step 3), export, wipe and
 * import with an equal digest plus a restore link in a fresh context (step 4), and the clock steps (step 6).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const digest = (page) => page.evaluate(() => window.__ls.digest());
export const nEvents = (page) => page.evaluate(() => window.__ls.state().events);
const DAY = 86_400_000;

async function clickButton(page, text) {
  await page.locator('main button:not([disabled])', { hasText: text }).first().click();
}

/**
 * The welcome on a first launch (S32): one screen with no tab bar and no questions; its button opens the first
 * lesson. Returns what it saw.
 */
export async function runWelcome(page, onScreen) {
  await page.waitForSelector('.welcome h1', { timeout: 30_000 });
  await onScreen('welcome');
  const out = { fields: await page.locator('.welcome input, .welcome textarea').count(), tabbar: await page.locator('.tabbar').count() };
  await clickButton(page, 'Start the first lesson');
  await page.waitForSelector('.session', { timeout: 30_000 });
  out.inSession = await page.evaluate(() => location.hash);
  out.ok = out.fields === 0 && out.tabbar === 0 && out.inSession === '#/session';
  return out;
}

/** The classic lesson beside the scene that Today offers first (S49); a session on screen is left before. */
export async function openClassic(page) {
  if (await page.locator('.session').count()) {
    await page.click('.header button:has-text("Leave the session")');
    await page.click('.leave-confirm button:has-text("Leave")');
  }
  // S75: one of the other ways to start.
  await page.locator('.choices summary').waitFor({ timeout: 30_000 });
  if (!(await page.locator('.choices details[open]').count())) await page.locator('.choices summary').click();
  await page.locator('.choices button', { hasText: 'The same lesson as exercises' }).click({ timeout: 30_000 });
  await page.waitForSelector('.session .step', { timeout: 15_000 });
}

/**
 * A slow first load (one unit file held back 3 s): the welcome's main button waits as "Opening the course", then
 * opens the first lesson, never Today (live-test 2026-12-14).
 */
export async function checkSlowStart(freshContext, base) {
  const ctx = await freshContext();
  try {
    await ctx.route(/assets\/L1-U06-[^/]*\.js$/, async (route) => {
      await new Promise((r) => setTimeout(r, 3000));
      await route.continue();
    });
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1`);
    await page.waitForSelector('.welcome h1', { timeout: 30_000 });
    const start = page.locator('.welcome button').first();
    const out = { waiting: await start.isDisabled(), label: await start.textContent() };
    await start.click({ timeout: 15_000 });
    await page.waitForSelector('.session', { timeout: 15_000 }).catch(() => undefined);
    out.hash = await page.evaluate(() => location.hash);
    out.ok = out.waiting && out.hash === '#/session';
    return out;
  } finally {
    await ctx.close();
  }
}

/** At the first lesson's close: the time and plan offer (S32), answered once. */
export async function answerTimeOffer(page, onScreen) {
  await page.waitForSelector('.setup-offer', { timeout: 15_000 });
  await onScreen('setup-time');
  await page.locator('.setup-offer button', { hasText: 'Set my time' }).click();
  await page.locator('.setup-offer button', { hasText: '20 min' }).click();
  await page.locator('.setup-offer button', { hasText: 'Continue' }).click();
  await page.fill('#plan-cue', 'pour my morning coffee');
  await page.fill('#plan-place', 'at the kitchen table');
  await page.fill('#plan-action', 'open the app for one exercise');
  await page.locator('.setup-offer button', { hasText: 'Save the plan' }).click();
  await page.waitForSelector('.setup-offer', { state: 'detached', timeout: 15_000 });
}

/** At a later lesson's close: the moments offer (S31, S32), two moments that share a step, one in the learner's words. */
export async function answerMomentsOffer(page, onScreen) {
  await page.waitForSelector('.setup-offer', { timeout: 15_000 });
  await page.locator('.setup-offer button', { hasText: 'Pick moments' }).click();
  await page.waitForSelector('.moment-picks .check', { timeout: 15_000 });
  await page.locator('.moment-picks .check', { hasText: 'Ordering tacos' }).locator('input').check();
  await page.locator('.moment-picks .check', { hasText: 'Shopping' }).locator('input').check();
  await page.locator('.moment-pick', { hasText: 'Ordering tacos' }).locator('button', { hasText: 'Add your own words' }).click();
  await page.fill('#moment-words-m-tacos', 'Ordering tacos at a market and asking what the salsa is made of');
  await onScreen('setup-moments');
  await page.locator('.setup-offer button', { hasText: 'Save' }).first().click();
  await page.waitForSelector('.vision .vision-steps', { timeout: 15_000 });
  const cards = await page.locator('.vision').count();
  const shared = await page.locator('.vision .vstep-shared', { hasText: 'helps with 2' }).count();
  await onScreen('moments-card');
  return { cards, shared, ok: cards === 1 && shared === 1 };
}

/**
 * Fixes of the 2026-12-14 review that can regress, in a fresh context:
 * - with every session of the first unit done and its check open, Today's main choice names the unit check, and the
 *   planned session holds the check, no lesson, and at most 3 re-encounters with one episode replay (S36);
 * - a typed answer that is one word plays the carrier and shows it as "Heard in" (S47);
 * - tap options are not shown in the authored order every time (S35): over 12 sessions' seeds, the right answer of
 *   a three-option item is not always in first place.
 */
export async function checkReviewFixes(freshContext, base, unit) {
  const ctx = await freshContext({ skipWelcome: true });
  const out = {};
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1#/today`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    await page.evaluate(([id, ns]) => window.__ls.completeSessions(id, ns), [unit.id, unit.sessions.map((s) => s.n)]);
    await page.evaluate((ms) => window.__ls.advanceClock(ms), DAY * 1.05);
    await page.click('.tabbar a[href="#/path"]');
    await page.click('.tabbar a[href="#/today"]');
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    out.mainChoice = ((await page.locator('.choices .btn-main').textContent()) ?? '').trim();
    out.plan = (await page.evaluate(() => window.__ls.planSteps())) ?? [];
    const re = out.plan.filter((s) => s.startsWith('reencounter'));
    out.checkNamed = out.mainChoice === `Unit check: ${unit.title}` && out.plan.includes('check') && !out.plan.includes('unit');
    out.capped = re.length >= 1 && re.length <= 3 && re.filter((s) => s === 'reencounter:episode').length <= 1;

    // The first produce item whose first answer is a word with an S34 phrase that has a clip.
    const item = unit.activities.flatMap((a) => a.items ?? []).find((i) => i.type === 'produce' && !i.free
      && unit.lexicon.some((l) => l.audio_es && l.es === i.answers[0]));
    out.item = item?.id ?? null;
    if (item) {
      const { carrier } = JSON.parse(readFileSync('content/audio-phrases.json', 'utf8'));
      const phrase = carrier.replace('{}', `«${item.answers[0]}»`);
      await page.evaluate(([id, ids]) => window.__ls.practice(id, ids), [unit.id, [item.id]]);
      await page.waitForSelector('.trial input.field-input', { timeout: 15_000 });
      await page.fill('.trial input.field-input', item.answers[0]);
      await page.keyboard.press('Enter');
      await page.waitForSelector('.feedback .heard-in', { timeout: 10_000 }).catch(() => undefined);
      out.heardIn = ((await page.locator('.feedback .heard-in').textContent().catch(() => '')) ?? '').trim();
      out.heardInOk = out.heardIn.includes(phrase);
    }

    // S35: a three-option item across sessions. Each practice run is a new session with its own seed.
    const three = unit.activities.flatMap((a) => a.items ?? []).find((i) => i.type === 'choice' && i.options.length === 3 && !/^\W*\d/.test(i.options[0]));
    const places = [];
    for (let k = 0; three && k < 12; k++) {
      // Back to Today first: a new practice run started on the session screen would not remount it.
      await page.evaluate(() => { location.hash = '#/today'; });
      await page.waitForSelector('.choices button', { timeout: 15_000 });
      await page.evaluate(([id, ids]) => window.__ls.practice(id, ids), [unit.id, [three.id]]);
      await page.waitForFunction((key) => window.__ls.state().trial?.key === key, three.id, { timeout: 15_000 });
      places.push((await page.evaluate(() => window.__ls.answer())).index);
      const first = ((await page.locator('.trial .options li:first-child .option-btn').textContent()) ?? '');
      if (places[places.length - 1] === 0 && !first.includes(three.options[three.answer])) places[places.length - 1] = -1;
    }
    out.places = places;
    out.shuffled = new Set(places).size > 1 && !places.includes(-1);
    // S33: inside a session (the practice run above is one) the header menu reaches Plan and Backup too.
    out.menu = await page.locator('.header .menu-list a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    out.menuOk = (await page.locator('.header button', { hasText: 'Leave' }).count()) > 0 && ['#/plan', '#/backup', '#/credits', '#/about'].every((h) => out.menu.includes(h));
    // The debug hook names the voice of every clip that played (a walk reads this to prove a speaker's voice).
    const clips = (await page.evaluate(() => window.__ls.clips())) ?? [];
    out.clipsPlayed = clips.length;
    out.clipVoices = [...new Set(clips.map((c) => c.voice))];
    out.ok = out.checkNamed && out.capped && out.heardInOk === true && out.shuffled && out.menuOk;
    return out;
  } finally {
    await ctx.close();
  }
}

/** Step 3: a reload keeps the log. */
export async function checkReload(page, base) {
  const before = await digest(page);
  await page.goto(`${base}?debug=1#/today`);
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  const after = await digest(page);
  return { ok: before === after, before, after };
}

/** Step 4: export the file, delete all data, import with merge; then a restore link in a fresh context. */
export async function checkBackup(page, base, tmp, freshContext, onScreen) {
  await page.goto(`${base}?debug=1#/backup`);
  await page.waitForSelector('.page h1');
  const personal = page.locator('label.check input[type=checkbox]').first();
  if (await personal.count()) await personal.check();
  await onScreen('backup');
  const [download] = await Promise.all([page.waitForEvent('download'), clickButton(page, 'Save a backup file')]);
  const file = join(tmp, download.suggestedFilename());
  await download.saveAs(file);
  await page.waitForTimeout(300);
  const before = { digest: await digest(page), events: await nEvents(page) };

  await page.goto(`${base}?debug=1#/settings`);
  await page.waitForSelector('.page h1');
  await clickButton(page, 'Delete all data');
  await Promise.all([page.waitForNavigation(), clickButton(page, 'Delete everything')]);
  await page.waitForFunction(() => window.__ls && window.__ls.state().events === 0, null, { timeout: 30_000 });
  const wiped = await nEvents(page);

  await page.goto(`${base}?debug=1#/backup`);
  await page.waitForSelector('#backup-file');
  await page.setInputFiles('#backup-file', file);
  await page.waitForSelector('.import-ready');
  await clickButton(page, 'Merge with this device');
  await page.waitForSelector('text=Imported:');
  const after = { digest: await digest(page), events: await nEvents(page) };

  const payload = readFileSync(file, 'utf8').trim();
  let restore = { skipped: 'payload over 32,768 characters: the app offers the file only' };
  if (payload.length <= 32_768) {
    const ctx = await freshContext();
    const p = await ctx.newPage();
    await p.goto(`${base}?debug=1#restore=${payload}`);
    await p.waitForSelector('.import-ready', { timeout: 30_000 });
    const url = p.url();
    restore = { ok: url.endsWith('#/restore') && !url.includes(payload.slice(0, 40)), url: url.slice(-40) };
    await ctx.close();
  }
  return { ok: wiped === 0 && before.digest === after.digest && before.events === after.events, before, wiped, after, file, restore };
}

/** Step 6: one day later session 2 opens and reviews are due; three more days later, no overdue count shows. */
export async function checkClock(page, driver, unit, onClose) {
  const out = {};
  await page.evaluate((ms) => window.__ls.advanceClock(ms), DAY * 1.05);
  await page.click('.tabbar a[href="#/path"]');
  await page.click('.tabbar a[href="#/today"]');
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  // Today names the open lesson on its first button and offers the reviews that came due (their count waits until
  // the fourth session, as the first sessions plan none).
  // A session with a scene goes by the scene's title.
  const title = (n) => (unit.play?.scenes.find((s) => s.session === n) ?? unit.sessions.find((s) => s.n === n)).title_en;
  out.day1 = { subgoal: await page.locator('.choices button', { hasText: title(2) }).first().textContent(), due: await page.locator('.choices button', { hasText: /^Reviews: about/ }).count() };
  // S36: the episode's 24-hour check comes before the episode is replayed, and at most 3 re-encounters are planned.
  const planned = (await page.evaluate(() => window.__ls.planSteps())) ?? [];
  const probeAt = planned.indexOf('probe:episode');
  const replayAt = planned.indexOf('reencounter:episode');
  out.day1.plan = planned;
  out.day1.checkBeforeReplay = probeAt >= 0 && replayAt > probeAt && planned.filter((s) => s.startsWith('reencounter')).length <= 3;

  // Sessions 2 and 3 marked done (the debug hook writes their step events), then session 4 with the anchor dialogue.
  await page.evaluate(() => window.__ls.completeSessions('L0-U01', [2, 3]));
  await page.evaluate((ms) => window.__ls.advanceClock(ms), DAY * 1.05);
  await page.click('.tabbar a[href="#/path"]');
  await page.click('.tabbar a[href="#/today"]');
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  // The offline check left a session part-way, so Resume comes first; starting the lesson ends that one.
  out.resumeOffered = await page.locator('.choices .btn-main', { hasText: 'Resume the session' }).count();
  const lesson4 = page.locator('.choices button', { hasText: title(4) });
  out.session4 = await lesson4.textContent();
  await openClassic(page);
  await driver.runSession(async () => { out.moments = await onClose?.(); });
  out.voices = voiceReport(await page.evaluate(() => window.__ls.clips()), unit);
  out.dialogueRuns = await page.evaluate(async () => {
    const db = await new Promise((res) => { const r = indexedDB.open('learn-spanish-data'); r.onsuccess = () => res(r.result); });
    const all = await new Promise((res) => { const t = db.transaction('events').objectStore('events').getAll(); t.onsuccess = () => res(t.result); });
    return all.filter((e) => e.type === 'dialogue').map((e) => `${e.dialogue} ${e.context} ${e.startLevel} completed=${e.completed}`);
  });

  await page.evaluate((ms) => window.__ls.advanceClock(ms), DAY * 3.05);
  await page.click('.tabbar a[href="#/path"]');
  await page.click('.tabbar a[href="#/today"]');
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  out.welcomeBack = { dueShown: await page.locator('main', { hasText: 'Reviews due' }).count() };
  await page.click('.choices .btn-main');
  await page.waitForSelector('.session');
  out.welcomeBack.note = await page.locator('.note-block', { hasText: 'Welcome back' }).count();
  out.welcomeBack.dueInSession = await page.locator('main', { hasText: 'Reviews due' }).count();
  // Leaving asks first, then pauses: Today offers to resume at the same step (S32).
  const where = () => page.evaluate(() => { const s = window.__ls.state(); return `${s.session?.index}:${s.trial?.key ?? ''}`; });
  const before = await where();
  await page.click('.header button:has-text("Leave the session")');
  await page.click('.leave-confirm button:has-text("Leave")');
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  await page.click('.choices .btn-main:has-text("Resume the session")');
  await page.waitForSelector('.session', { timeout: 15_000 });
  await page.waitForFunction(() => window.__ls.state().trial !== null, null, { timeout: 10_000 }).catch(() => undefined);
  const after = await where();
  out.resume = { before, after, same: before === after };
  await page.click('.header button:has-text("Leave the session")');
  await page.click('.leave-confirm button:has-text("Leave")');
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  out.ok = out.day1.due > 0 && out.day1.checkBeforeReplay && (out.day1.subgoal ?? '').includes(title(2)) && (out.session4 ?? '').includes(title(4)) && out.dialogueRuns.length > 0
    && out.welcomeBack.dueShown === 0 && out.welcomeBack.note > 0 && out.welcomeBack.dueInSession === 0 && (!onClose || out.moments?.ok === true)
    && out.resume.same;
  return out;
}

/** The clips a walk played, read from the debug hook: how many asked for a speaker's voice and got another one. */
export function voiceReport(clips, unit) {
  // The uses that need their speaker's voice (the skill's audio.md "The clip key"): a story line or a partner line of a
  // cast speaker, the learner's story lines, and the model and ready-made lines of a learner turn (v-learner). Every
  // other play may ask for a voice as a preference and take any clip.
  const cast = Object.fromEntries(JSON.parse(readFileSync('content/course.json', 'utf8')).cast.map((c) => [c.id, c.voice]));
  const need = new Set();
  const add = (text, voice) => { if (text && voice && !text.includes('{')) need.add(`${text.normalize('NFC').trim()}|${voice}`); };
  const voiceOf = (speaker) => (speaker === 'learner' ? 'v-learner' : cast[speaker]);
  for (const sc of unit.episode.scenes) for (const ln of sc.lines) add(ln.es, voiceOf(ln.speaker));
  for (const o of unit.episode.branch?.options ?? []) for (const ln of o.lines) add(ln.es, voiceOf(ln.speaker));
  for (const d of unit.dialogues) for (const n of d.nodes) {
    if (n.es) add(n.es, voiceOf(n.speaker));
    if (n.learner) for (const s of [n.model_es, ...(n.support?.scripted ?? [])]) add(s, 'v-learner');
  }
  const lines = (clips ?? []).filter((c) => c.wanted && need.has(`${c.text}|${c.wanted}`));
  const byVoice = {};
  for (const c of lines.filter((x) => x.own)) byVoice[c.wanted] = (byVoice[c.wanted] ?? 0) + 1;
  const preferred = (clips ?? []).filter((c) => c.wanted && !c.own && !need.has(`${c.text}|${c.wanted}`)).length;
  return { played: (clips ?? []).length, lines: lines.length, other: lines.filter((c) => !c.own).map((c) => `${c.text}: wanted ${c.wanted}, played ${c.voice}`), byVoice, preferredVoiceNotAvailable: preferred };
}

/**
 * Audio that exists since the review branch was voiced:
 *   words   a learner who types uno, diez, doce or correr hears the phrase clip (the bare clip is gone) and never
 *           sees "No audio yet"; the feedback names the phrase;
 *   phrases the new audio phrases and changed lines resolve to a clip that the build serves;
 *   pair    the él and el round plays the clips of its trials.
 */
export async function checkNewAudio(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  const out = { words: [], phrases: [], pair: [] };
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1#/today`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    const table = JSON.parse(readFileSync('content/audio-phrases.json', 'utf8'));
    const manifest = JSON.parse(readFileSync('content/audio-manifest.json', 'utf8'));
    const unitOf = (id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8'));
    for (const [uid, iid] of [['L0-U01', 'it.L0-U01.w8'], ['L0-U03', 'it.L0-U03.w9'], ['L0-U03', 'it.L0-U03.w13'], ['L1-U04', 'it.L1-U04.w20']]) {
      const item = unitOf(uid).activities.flatMap((a) => a.items ?? []).find((i) => i.id === iid);
      const word = item.answers[0];
      const phrase = table.carrier.replace('{}', word);
      const shown = table.carrier.replace('{}', `«${word}»`);
      await page.evaluate(() => { location.hash = '#/today'; });
      await page.waitForSelector('.choices button', { timeout: 15_000 });
      const before = (await page.evaluate(() => window.__ls.clips())).length;
      await page.evaluate(([u, ids]) => window.__ls.practice(u, ids), [uid, [iid]]);
      await page.waitForSelector('.trial input.field-input', { timeout: 15_000 });
      await page.fill('.trial input.field-input', word);
      await page.keyboard.press('Enter');
      await page.waitForSelector('.feedback .heard-in', { timeout: 10_000 }).catch(() => undefined);
      const heardIn = ((await page.locator('.feedback .heard-in').textContent().catch(() => '')) ?? '').trim();
      await page.waitForFunction((n) => window.__ls.clips().length > n, before, { timeout: 8_000 }).catch(() => undefined);
      const played = (await page.evaluate(() => window.__ls.clips())).slice(before);
      const chosen = await page.evaluate((w) => window.__ls.audio(w), word);
      const noAudio = await page.locator('main', { hasText: 'No audio yet' }).count();
      const phraseClips = manifest.texts[phrase] ?? [];
      const ok = heardIn.includes(shown) && noAudio === 0 && chosen?.status === 'clip' && phraseClips.includes(chosen.key) && !(word in manifest.texts)
        && played.some((c) => c.text === word) && played.filter((c) => c.text === word).every((c) => phraseClips.includes(c.key));
      out.words.push({ item: iid, word, phrase, heardIn, played: played.map((c) => `${c.key} ${c.voice}`), chosen: chosen ? `${chosen.key} ${chosen.voice}` : null, noAudio, ok });
    }
    const pair = unitOf('L1-U01').activities.flatMap((a) => a.items ?? []).find((i) => i.id === 'it.L1-U01.mp2');
    const texts = [...unitOf('L0-U03').lexicon, ...unitOf('L0-U06').lexicon, ...unitOf('L1-U04').lexicon, ...unitOf('L1-U05').lexicon]
      .filter((l) => ['lx.ahora', 'ch.soy-de', 'ch.vivo-en', 'ch.y-tu', 'lx.aprender', 'lx.calle', 'lx.te-tea'].includes(l.id)).map((l) => l.audio_es)
      .concat(['¡Voy, doña Lupe!', 'Disculpe, ¿tienen leche?'], pair.trials.map((t) => t.es));
    for (const text of texts) {
      const r = await page.evaluate(async (t) => {
        const a = await window.__ls.audio(t);
        if (!a?.url) return { text: t, status: a?.status ?? 'none', served: false };
        const res = await fetch(a.url);
        return { text: t, status: a.status, voice: a.voice, served: res.ok && (await res.blob()).size > 1000 };
      }, text);
      out.phrases.push(r);
    }
    // The round itself: the first trial plays on its own; each trial text that plays is recorded with its voice.
    await page.evaluate(() => { location.hash = '#/today'; });
    await page.waitForSelector('.choices button', { timeout: 15_000 });
    const start = (await page.evaluate(() => window.__ls.clips())).length;
    await page.evaluate(([u, ids]) => window.__ls.practice(u, ids), ['L1-U01', ['it.L1-U01.mp2']]);
    const pairTexts = pair.trials.map((t) => t.es);
    await page.waitForFunction(([n, ts]) => window.__ls.clips().slice(n).some((c) => ts.includes(c.text)), [start, pairTexts], { timeout: 15_000 }).catch(() => undefined);
    out.pair = (await page.evaluate(() => window.__ls.clips())).slice(start).filter((c) => pairTexts.includes(c.text)).map((c) => `${c.text} ${c.voice}`);
    out.ok = out.words.every((w) => w.ok) && out.phrases.every((p) => p.status === 'clip' && p.served) && out.pair.length > 0;
    return out;
  } finally {
    await ctx.close();
  }
}

/**
 * The carrier (S37), once its audio exists:
 *   note      a sound drill shows the carrier note once: on the round's first screen, one paragraph, and not on the next trial;
 *   plays     a drill word plays a clip of its carrier phrase (read from the debug hook);
 *   heardIn   the feedback of a carrier entry shows the phrase with its word marked: La palabra es: «ola».;
 *   invented  a sound-match round with invented options says that an invented word stays invented;
 *   uniform   within every item, the Spanish options all play a carrier clip or none does.
 */
export async function checkCarrier(freshContext, base) {
  const ctx = await freshContext({ skipWelcome: true });
  const out = {};
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1#/today`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    const table = JSON.parse(readFileSync('content/audio-phrases.json', 'utf8'));
    const manifest = JSON.parse(readFileSync('content/audio-manifest.json', 'utf8'));
    const bare = (t) => t.normalize('NFC').trim().replace(/[.?!¿¡]+$/u, '').replace(/^[¿¡]+/u, '');
    const carrierOf = (t) => table.carrier.replace('{}', bare(t));
    // S47: one word with no punctuation of its own is in the carrier by rule; the table holds longer texts.
    const carried = (t) => /^[\p{L}\p{M}\p{N}]+$/u.test(t.normalize('NFC').trim()) || table.phrases[t] === carrierOf(t);
    const carrierClips = (t) => manifest.texts[carrierOf(t)] ?? [];
    const units = ['L0-U01', 'L0-U02', 'L0-U03', 'L0-U04', 'L0-U05', 'L0-U06', 'L1-U01', 'L1-U02', 'L1-U03', 'L1-U04', 'L1-U05', 'L1-U06']
      .map((id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')));
    const items = units.flatMap((u) => [...u.activities.flatMap((a) => a.items ?? []), ...u.episode.questions, ...u.check.items].map((it) => ({ unit: u.id, it })));
    const toToday = async () => {
      await page.evaluate(() => { location.hash = '#/today'; });
      await page.waitForSelector('.choices button', { timeout: 15_000 });
    };

    // A sound-match round with an invented option: the note, the clips of its options, the feedback line.
    const sm = items.find((x) => x.it.type === 'sound_match' && (x.it.pseudo_options ?? []).length > 0 && x.it.options_es.every(carried));
    out.soundMatch = { item: sm?.it.id ?? null };
    if (sm) {
      const start = (await page.evaluate(() => window.__ls.clips())).length;
      await page.evaluate(([u, ids]) => window.__ls.practice(u, ids), [sm.unit, [sm.it.id]]);
      await page.waitForSelector('.item-sound .options .option-btn', { timeout: 15_000 });
      const note = page.locator('.item-sound p.muted', { hasText: 'La palabra es' });
      await note.first().waitFor({ timeout: 8_000 }).catch(() => undefined);
      out.soundMatch.notes = await note.count();
      out.soundMatch.noteText = ((await note.first().textContent().catch(() => '')) ?? '').trim();
      out.soundMatch.invented = out.soundMatch.noteText.includes('invented word stays invented');
      const plays = page.locator('.item-sound .options .btn-play');
      for (let k = 0; k < await plays.count(); k++) {
        const n = (await page.evaluate(() => window.__ls.clips())).length;
        await plays.nth(k).click();
        await page.waitForFunction((m) => window.__ls.clips().length > m, n, { timeout: 8_000 }).catch(() => undefined);
        await page.waitForTimeout(400);
      }
      const played = (await page.evaluate(() => window.__ls.clips())).slice(start).filter((c) => sm.it.options_es.includes(c.text));
      out.soundMatch.played = played.map((c) => `${c.text} ${c.key} ${c.voice}`);
      out.soundMatch.playsCarrier = new Set(played.map((c) => c.text)).size === sm.it.options_es.length && played.every((c) => carrierClips(c.text).includes(c.key));
      const expected = await page.evaluate(() => window.__ls.answer());
      await page.locator('.item-sound .options li').nth(expected.index).locator('.option-btn').click();
      await page.waitForSelector('.feedback .heard-in', { timeout: 10_000 }).catch(() => undefined);
      out.soundMatch.heardIn = ((await page.locator('.feedback .heard-in').textContent().catch(() => '')) ?? '').trim();
      const right = sm.it.options_es[sm.it.answer];
      out.soundMatch.heardInMarked = out.soundMatch.heardIn.includes(table.carrier.replace('{}', `«${bare(right)}»`));
    }

    // A minimal-pair round of table words: the note on the first trial only, and the trial plays its carrier clip.
    const mp = items.find((x) => x.it.type === 'minimal_pair' && x.it.trials.every((t) => carried(t.es)));
    out.pair = { item: mp?.it.id ?? null };
    if (mp) {
      await toToday();
      const start = (await page.evaluate(() => window.__ls.clips())).length;
      await page.evaluate(([u, ids]) => window.__ls.practice(u, ids), [mp.unit, [mp.it.id]]);
      await page.waitForSelector('.item-pairs .options .option-btn', { timeout: 15_000 });
      const texts = mp.it.trials.map((t) => t.es);
      const note = page.locator('.item-pairs p.muted', { hasText: 'La palabra es' });
      await note.first().waitFor({ timeout: 8_000 }).catch(() => undefined);
      out.pair.notesFirst = await note.count();
      await page.waitForFunction(([n, ts]) => window.__ls.clips().slice(n).some((c) => ts.includes(c.text)), [start, texts], { timeout: 15_000 }).catch(() => undefined);
      const played = (await page.evaluate(() => window.__ls.clips())).slice(start).filter((c) => texts.includes(c.text));
      out.pair.played = played.map((c) => `${c.text} ${c.key} ${c.voice}`);
      out.pair.playsCarrier = played.length > 0 && played.every((c) => carrierClips(c.text).includes(c.key));
      out.pair.noAudio = await page.locator('.item-pairs', { hasText: 'No audio yet' }).count();
      await page.locator('.item-pairs .options .option-btn').first().click();
      await page.locator('.item-pairs .btn-primary').click();
      await page.waitForFunction(() => /2 of/.test(document.querySelector('.item-pairs')?.textContent ?? ''), null, { timeout: 8_000 }).catch(() => undefined);
      out.pair.notesSecond = await note.count();
    }

    // All or none: the clip the page chooses for each Spanish option of an item is a carrier clip for all of them or for none.
    const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
    const sets = items.flatMap(({ it }) => {
      const opts = it.type === 'sound_match' ? it.options_es : it.type === 'choice' && it.options_lang === 'es' ? it.options.filter((_, i) => !(it.error_options ?? []).includes(i)) : [];
      const twins = opts.some((a, i) => opts.some((b, k) => k !== i && fold(a) === fold(b)));
      return opts.length > 1 && !twins && opts.some(carried) ? [{ id: it.id, opts }] : [];
    });
    const chosen = await page.evaluate(async (all) => {
      const res = {};
      for (const t of all) res[t] = (await window.__ls.audio(t))?.key ?? null;
      return res;
    }, [...new Set(sets.flatMap((s) => s.opts))]);
    const mixed = sets.filter((s) => new Set(s.opts.map((o) => carrierClips(o).includes(chosen[o]))).size > 1).map((s) => s.id);
    const silent = sets.filter((s) => s.opts.some((o) => chosen[o] === null)).map((s) => s.id);
    out.uniform = { items: sets.length, inCarrier: sets.filter((s) => s.opts.every((o) => carrierClips(o).includes(chosen[o]))).length, mixed, silent };
    out.ok = out.soundMatch.notes === 1 && out.soundMatch.invented === true && out.soundMatch.playsCarrier === true && out.soundMatch.heardInMarked === true
      && out.pair.notesFirst === 1 && out.pair.notesSecond === 0 && out.pair.playsCarrier === true && out.pair.noAudio === 0 && mixed.length === 0 && silent.length === 0;
    return out;
  } finally {
    await ctx.close();
  }
}

/**
 * The new-word card and the typed form (S47, the owner's report on ser and hola): the card first plays the word in the
 * carrier, then its use, which shows with its English and, when it holds another form, a note; the word typed right
 * plays the carrier again. A card without a phrase plays the word twice.
 */
export async function checkWordCards(freshContext, base, shoot = async () => undefined) {
  const ctx = await freshContext({ skipWelcome: true });
  const out = { cards: [] };
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1#/today`);
    await page.waitForSelector('.choices button', { timeout: 30_000 });
    const { carrier } = JSON.parse(readFileSync('content/audio-phrases.json', 'utf8'));
    const manifest = JSON.parse(readFileSync('content/audio-manifest.json', 'utf8'));
    const unit = JSON.parse(readFileSync('content/units/L0-U01.json', 'utf8'));
    const ids = ['lx.hola', 'lx.ser', 'lx.mirar'];
    const clips = async (from) => (await page.evaluate(() => window.__ls.clips())).slice(from).map((c) => manifest.clips[c.key]?.text);
    const waitClips = (n) => page.waitForFunction((k) => window.__ls.clips().length >= k, n, { timeout: 12_000 }).catch(() => undefined);
    await page.evaluate((x) => window.__ls.wordCards('L0-U01', x), ids);
    // The queue mixes the trials of the words, so follow whatever is on screen.
    let last = null;
    for (let k = 0; k < ids.length * 2; k++) {
      await page.waitForFunction((was) => { const key = window.__ls.state().trial?.key; return key && key !== was; }, last, { timeout: 15_000 });
      last = await page.evaluate(() => window.__ls.state().trial.key);
      const [kind, id] = [last.slice(0, last.indexOf(':')), last.slice(last.indexOf(':') + 1)];
      const lx = unit.lexicon.find((l) => l.id === id);
      const said = carrier.replace('{}', lx.es);
      if (kind === 'present') {
        // The first play may start before the key is read, so look back from the word's last clip.
        const start = await page.evaluate((w) => { const all = window.__ls.clips(); const at = all.map((c) => c.text).lastIndexOf(w); return at < 0 ? all.length : at; }, lx.es);
        await waitClips(start + 2);
        const heard = await clips(start);
        const text = (await page.locator('.item-present').textContent()) ?? '';
        if (id === 'lx.ser') await shoot(page, 'word-card');
        const wants = [lx.audio_en, lx.audio_note_en?.replace(/[*~]/g, ''), lx.gloss_en].filter(Boolean);
        out.cards.push({ id, kind, heard, ok: heard.length === 2 && heard[0] === said && heard[1] === (lx.audio_es ?? said) && wants.every((w) => text.includes(w)) });
      } else {
        const before = (await page.evaluate(() => window.__ls.clips())).length;
        await page.fill('.trial input.field-input', lx.es);
        await page.keyboard.press('Enter');
        await waitClips(before + 1);
        const typed = await clips(before);
        const noAudio = await page.locator('main', { hasText: 'No audio yet' }).count();
        out.cards.push({ id, kind, typed, noAudio, ok: typed.length === 1 && typed[0] === said && noAudio === 0 });
      }
      await page.locator('main .btn-primary').last().click();
    }
    out.ok = out.cards.length === ids.length * 2 && out.cards.every((c) => c.ok);
    return out;
  } finally {
    await ctx.close();
  }
}

/**
 * Today (S57) for a new learner and with a session left part-way: one main button, the other choices behind one link,
 * the classic lesson as a link of its own.
 */
export async function checkToday(freshContext, base, shoot = async () => undefined) {
  const ctx = await freshContext({ skipWelcome: true });
  const out = {};
  try {
    const page = await ctx.newPage();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${base}?debug=1#/today`);
    const look = async () => {
      await page.waitForSelector('.choices .btn-main', { timeout: 30_000 });
      const shown = await page.locator('.choices button').evaluateAll((bs) => bs.filter((b) => b.checkVisibility()).map((b) => b.textContent.trim()));
      await page.locator('.choices summary').click();
      const opened = await page.locator('.choices details button').evaluateAll((bs) => bs.filter((b) => b.checkVisibility()).map((b) => b.textContent.trim()));
      return { primary: await page.locator('.today .choices .btn-primary').count(), shown, opened };
    };
    out.fresh = await look();
    await shoot(page, 'today-open');
    await openClassic(page);
    await page.click('.header button:has-text("Leave the session")');
    await page.click('.leave-confirm button:has-text("Leave")');
    out.paused = await look();
    // S75: the classic lesson is one of the other ways, no longer a link beside the button.
    out.ok = [out.fresh, out.paused].every((x) => x.primary === 1 && x.shown.length === 1 && x.opened.length >= 1)
      && out.fresh.shown[0].startsWith('Start: ') && out.paused.shown[0] === 'Resume the session'
      && out.fresh.opened.includes('The same lesson as exercises');
    return out;
  } finally {
    await ctx.close();
  }
}

/**
 * What the driver saw of the frame (S53, S54): every exercise had its task line with one main button at most, and every
 * screen of a words step named its round, with the task that belongs to it.
 */
export function framesReport(frames) {
  const belongs = { 'New words': ['New'], 'Pick the meaning': ['Pick'], 'Type the meaning': ['Type'], 'Type it in Spanish': ['Type', 'Say'], 'Use it': ['Pick', 'Type', 'Say', 'Listen'] };
  // The sound steps carry one name (S58); the rounds and their changes are those of the words step.
  const sounds = ['Listen', 'Pick', 'Type', 'Say'];
  const noTask = frames.filter((f) => !f.task || !f.how).map((f) => f.key);
  const twoButtons = frames.filter((f) => f.foots > 1).map((f) => f.key);
  const words = frames.filter((f) => f.round !== null && f.round !== 'Sounds');
  const wrongRound = frames.filter((f) => f.round !== null && !(f.round === 'Sounds' ? sounds : belongs[f.round])?.includes(f.task)).map((f) => `${f.key}: ${f.round}, ${f.task}`);
  const changes = words.filter((f, i) => i > 0 && f.round !== words[i - 1].round).length;
  return { ok: frames.length > 0 && words.length > 20 && !noTask.length && !twoButtons.length && !wrongRound.length && changes <= words.length * 0.4, exercises: frames.length, words: words.length, sounds: frames.filter((f) => f.round === 'Sounds').length, changes, noTask, twoButtons, wrongRound };
}
