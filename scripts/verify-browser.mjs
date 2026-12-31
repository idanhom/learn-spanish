#!/usr/bin/env node
/**
 * Browser verification (app-architecture "Build, test and deploy", QA checklist "App"). Run it against a preview of
 * a fresh build:  npm run build && npm run preview   then, in another shell:  npm run verify:browser
 * Options: --update-flow also builds dist-next and checks the update from build N to N+1 on port 4174 (step 10).
 * Env: PREVIEW_URL (default http://127.0.0.1:4173/learn-spanish/); CHROMIUM_PATH, else the newest Chromium in
 * ~/.cache/ms-playwright, else Playwright's default.
 *
 * Chromium needs the system libraries libnss3 and libnspr4: on a normal machine install them (Debian and Ubuntu:
 * `libnss3 libnspr4`; Fedora: `nss nspr`). Without root, unpack the packages into ~/.cache/learn-spanish-app/libs
 * (found automatically) or point LD_LIBRARY_PATH at their lib folder; an existing LD_LIBRARY_PATH is kept.
 *
 * Steps: the first-launch welcome (one screen, S32) into the full first session of the first unit through the UI (the
 * episode, one deliberate wrong typed answer, a recording with a fake microphone) to its close, where the time and
 * plan offer is answered, then "Done for today"; reload persistence;
 * export, wipe, import with an equal digest and a restore link in a fresh context; offline reload through the
 * service worker; the clock (session 2 due after a day, session 4 with the anchor dialogue at scripted level and
 * the moments offer at its close, two moments in one card, the welcome-back session with no overdue count; on day 1 the planned session has the
 * episode's 24-hour check before its replay, S36); the review fixes of 2026-12-14 (an open unit check named on Today, at most 3 re-encounters, "Heard in" under a short
 * typed answer, tap options that change place); the errand step of L1-U07 (answers by ear, the card, text hidden and
 * "Show text", a correction for a wrong fact said back); routes at 320 px and axe; feedback latency under 4x CPU throttling;
 * LCP and CLS; zero console errors and zero requests to another origin over the whole run (SPE-29); screenshots at
 * 360x800 and 1280x800, light and dark, in artifacts/. Exit 0 when every check passes, 1 otherwise, 4 when the
 * preview is not reachable.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeAudit, newContext } from './verify/audit.mjs';
import { launch } from './verify/chromium.mjs';
import { makeDriver } from './verify/driver.mjs';
import { checkErrand } from './verify/errand.mjs';
import { answerMomentsOffer, answerTimeOffer, checkBackup, checkCarrier, checkClock, checkNewAudio, checkReload, checkReviewFixes, checkSlowStart, checkToday, checkWordCards, framesReport, nEvents, openClassic, runWelcome, voiceReport } from './verify/flows.mjs';
import { checkOffline } from './verify/offline.mjs';
import { checkFeedbackLatency } from './verify/perf.mjs';
import { checkRoutes, makeShooter } from './verify/shots.mjs';
import { checkPerson, PACK_UNITS } from './verify/person.mjs';
import { checkPreview } from './verify/preview.mjs';
import { checkRound } from './verify/round.mjs';
import { checkCarried, checkFirstScene, checkScenes } from './verify/scene.mjs';
import { checkSkip } from './verify/skip.mjs';
import { checkUpdate } from './verify/update.mjs';

const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
const ORIGIN = new URL(BASE).origin;
const UPDATE = process.argv.includes('--update-flow');
const ART = 'artifacts';
const SCREENS = ['welcome', 'setup-time', 'setup-moments', 'moments-card', 'today', 'exercise', 'feedback', 'story', 'dialogue', 'close', 'me', 'practice', 'backup', 'credits'];
const UNIT = JSON.parse(readFileSync('content/units/L0-U01.json', 'utf8'));

const results = {};
const failures = [];
function record(name, ok, detail) {
  results[name] = detail;
  if (!ok) failures.push(name);
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}`);
}

try {
  const r = await fetch(BASE);
  if (!r.ok) throw new Error(String(r.status));
} catch (e) {
  console.error(`verify-browser: ${BASE} is not reachable (${e.message}). Run npm run build, then npm run preview.`);
  process.exit(4);
}

mkdirSync(ART, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'learn-spanish-verify-'));
const audit = makeAudit(ORIGIN);
const browser = await launch(['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']);
let aux = 0;
const fresh = (o = {}) => newContext(browser, audit, `aux${++aux}`, o);

try {
  const ctx = await newContext(browser, audit, 'main', { acceptDownloads: true, permissions: ['microphone'] });
  const page = await ctx.newPage();
  const shooter = makeShooter(page, ART, SCREENS);
  const driver = makeDriver(page, shooter.shoot);

  // First launch (S32): the one-screen welcome opens the first lesson.
  await page.goto(`${BASE}?debug=1`);
  const welcome = await runWelcome(page, shooter.shoot);
  record('welcome on first launch: one screen, no questions, no tab bar, straight into the first lesson', welcome.ok, welcome);
  results.firstLoad = await page.evaluate(() => window.__perf);
  record('LCP at most 2.5 s, CLS at most 0.1', results.firstLoad.lcp <= 2500 && results.firstLoad.cls <= 0.1, results.firstLoad);

  // Step 2: the full first session of the first unit through the UI, as the classic lesson beside the scene (the
  // scene has its own check below); its close offers the time and the plan.
  const t0 = Date.now();
  await openClassic(page);
  await driver.runSession(() => answerTimeOffer(page, shooter.shoot));
  await page.waitForSelector('.choices button', { timeout: 30_000 });
  await shooter.shoot('today');
  const s1 = await page.evaluate(async () => {
    const db = await new Promise((res) => { const r = indexedDB.open('learn-spanish-data'); r.onsuccess = () => res(r.result); });
    const all = await new Promise((res) => { const t = db.transaction('events').objectStore('events').getAll(); t.onsuccess = () => res(t.result); });
    const steps = all.filter((e) => e.type === 'step' && e.completed).map((e) => e.activity);
    const setup = all.some((e) => e.type === 'plan' && e.ifThen) && all.some((e) => e.type === 'settings' && e.dailyMinutes === 20);
    return { events: all.length, steps, prediction: all.some((e) => e.type === 'prediction'), episode: all.some((e) => e.type === 'exposure' && e.source === 'episode'), ended: all.some((e) => e.type === 'session_end' && e.completed), setup };
  });
  s1.seconds = Math.round((Date.now() - t0) / 1000);
  s1.wrongTyped = driver.flags.wrong;
  s1.recorded = driver.flags.recorded;
  record('first session of L0-U01 to "Done for today", with the episode, then the time and plan offer', s1.ended && s1.prediction && s1.episode && s1.wrongTyped === 2 && s1.setup, s1);
  // S53, S54: what the learner is asked to do is said in one place, and a words step runs in named rounds.
  const frames = framesReport(driver.flags.frames);
  record('one frame: every exercise of the session has its task line and at most one main button; the words step names each round and changes it on at most 4 of 10 screens', frames.ok, frames);
  record('no word of an answered option breaks across two lines on a phone', driver.flags.marked > 0 && driver.flags.broken.length === 0, { answered: driver.flags.marked, broken: driver.flags.broken });
  // Per-speaker playback, episode part: what the debug hook saw play during the session with the episode.
  const episodeVoices = voiceReport(await page.evaluate(() => window.__ls.clips()), UNIT);

  const reload = await checkReload(page, BASE);
  record('reload keeps the log (digest unchanged)', reload.ok, reload);

  const slow = await checkSlowStart(() => fresh(), BASE);
  record('slow first load: the welcome waits as "Opening the course", then opens the first lesson', slow.ok, slow);

  const backup = await checkBackup(page, BASE, tmp, () => fresh(), shooter.shoot);
  record('export, delete all data, import: equal digest; restore link lands on #/restore', backup.ok && backup.restore.ok !== false, backup);

  const offline = await checkOffline(page, ctx, BASE);
  record('offline reload: shell, cached unit step and clip from the worker', offline.ok, offline);

  const clock = await checkClock(page, driver, UNIT, () => answerMomentsOffer(page, shooter.shoot));
  record('clock: session 2 due after a day, session 4 with the anchor dialogue and the moments offer (one card, a shared step), welcome back without a due count, left and resumed at the same step', clock.ok, clock);
  // Per-speaker playback (feedback 143): no line that asked for its speaker's voice played in another one. The
  // episode has doña Lupe's lines in her voice; the conversation has the partner's lines in the partner's voice and
  // the learner's model lines in v-learner.
  const talk = clock.voices ?? { other: ['no clips read'], byVoice: {} };
  const partnerVoices = Object.keys(talk.byVoice).filter((v) => v !== 'v-learner');
  record('per-speaker voices: episode lines and conversation lines play in their speaker\'s voice, the learner\'s lines in v-learner',
    episodeVoices.other.length === 0 && (episodeVoices.byVoice['v-lupe'] ?? 0) > 0 && talk.other.length === 0 && (talk.byVoice['v-learner'] ?? 0) > 0 && partnerVoices.length > 0,
    { episode: episodeVoices, conversation: talk });

  await page.click('.tabbar a[href="#/me"]');
  await page.waitForSelector('.me h1');
  await shooter.shoot('me');
  await page.click('.tabbar a[href="#/practice"]');
  await page.waitForSelector('.practice h1');
  await shooter.shoot('practice');
  await page.evaluate(() => { location.hash = '#/credits'; });
  await page.waitForSelector('.credit-list .credit');
  await shooter.shoot('credits');
  results.events = await nEvents(page);
  await ctx.close();

  const missing = SCREENS.filter((s) => !shooter.taken.has(s));
  record('screenshots at 360x800 and 1280x800, light and dark, without overflow', missing.length === 0 && shooter.out.overflow.length === 0,
    { files: shooter.out.files.length, missing, overflow: shooter.out.overflow });

  const review = await checkReviewFixes(fresh, BASE, UNIT);
  record('review fixes: Today names an open unit check, at most 3 re-encounters, a short typed answer shows "Heard in", tap options change place', review.ok, review);

  const todayOverflow = [];
  const today = await checkToday(fresh, BASE, async (p, kind) => {
    const s = makeShooter(p, ART);
    await s.shoot(kind);
    todayOverflow.push(...s.out.overflow);
  });
  record('Today: one main button, every other choice behind one link, the classic lesson among them; Resume takes the main place when a session was left', today.ok && todayOverflow.length === 0, { ...today, overflow: todayOverflow });

  const newAudio = await checkNewAudio(fresh, BASE);
  record('new audio: uno, diez, doce and correr play their phrase clip and never show "No audio yet"; the new phrases are served; the él and el round plays its clips', newAudio.ok, newAudio);

  const carrier = await checkCarrier(fresh, BASE);
  record('carrier: the note shows once, a drill word plays its carrier clip, "Heard in" marks the word, an invented option gets its note, and an item\'s options all use the carrier or none does', carrier.ok, carrier);

  // S47: the owner's report on ser and hola. The clip's own text is compared with the card.
  const wordOverflow = [];
  const words = await checkWordCards(fresh, BASE, async (p, kind) => {
    const s = makeShooter(p, ART);
    await s.shoot(kind);
    wordOverflow.push(...s.out.overflow);
  });
  record('word cards: hola and ser first play "La palabra es: ...", then their phrase, which shows with its English and the note on its form; the word typed right plays the carrier', words.ok && wordOverflow.length === 0, { ...words, overflow: wordOverflow });

  // S42 to S44: the errand step of L1-U07, walked through its lesson. A failure here is recorded and the run goes on.
  const errand = await checkErrand(fresh, BASE).catch((e) => ({ ok: false, error: String(e?.message ?? e).split('\n')[0] }));
  record('errand step of L1-U07: each answer by ear plays and offers 3 options, the card shows before the run, the partner\'s text starts hidden and "Show text" brings it back, a wrong fact said back gets a correction and the right one leads on', errand.ok, errand);
  // The same walk through each later unit that ends on an errand step.
  for (const id of ['L1-U08', 'L1-U09', 'L1-U10'].filter((u) => existsSync(`content/units/${u}.json`))) {
    const later = await checkErrand(fresh, BASE, id).catch((e) => ({ ok: false, error: String(e?.message ?? e).split('\n')[0] }));
    record(`errand step of ${id}: the same walk`, later.ok, later);
  }

  // S45, S46: the skip-ahead test from the welcome, passed, failed at once and declined.
  const skipShots = { files: [], overflow: [] };
  const skip = await checkSkip(fresh, BASE, async (p, kind) => {
    const s = makeShooter(p, ART);
    await s.shoot(kind);
    skipShots.files.push(...s.out.files);
    skipShots.overflow.push(...s.out.overflow);
  });
  record('skip-ahead: a reload goes on at the same question, the result names the unit missed, nothing is skipped before a tap, the story so far leads into that unit\'s first lesson, a skip can be taken back, a beginner stops within 4 questions', skip.ok && skipShots.overflow.length === 0, { ...skip, shots: skipShots });

  // S48: every scene of every unit to its end, side by side, with a wrong answer first and a reload midway.
  const [play, carried, firstScene] = await Promise.all([checkScenes(fresh, BASE), checkCarried(fresh, BASE), checkFirstScene(fresh, BASE)]);
  record('first launch: the welcome opens the first scene, and its end closes the first session with the time offer', firstScene.ok, firstScene);
  record('scenes: each plays to its end after wrong answers and a reload, every line is heard, a detail to catch by ear is not on screen, the finished scene is logged; a choice comes back in a later scene (L1-U04) and in the next unit (L0-U01 to L0-U02)', play.ok && carried.ok, { ...play, carried });

  // S51: the preview opens every lesson of every unit and leaves the learner's own log alone.
  const look = await checkPreview(fresh, BASE);
  record('look around: every session, scene, episode and check of every unit opens; the learner\'s own log is unchanged and locked again after', look.ok, look);

  // S67 to S76: the round of 2026-12-26.
  const round = await checkRound(fresh, BASE);
  record('round of 2026-12-26: a scene by Enter, a repair phrase replays the line, the close and Today name the next scene, a known line is heard before it is read on a later day, a reload keeps the place in a classic lesson, a long word keeps its line at 320 to 390 px, a words step offers a stop at the end of a batch after 12 minutes, digits for a number word are sent back for the word', round.ok, round);

  // The pack for a conversation with a person, and where the written course stops.
  const person = await checkPerson(fresh, BASE);
  record('practise with a person: closed until the unit is done, then the model introduction with its clip, the questions, the card, a take whose length is told after, the ratings saved as one event; another name still plays and is told that the voice says Sam; Today and Path say where the written course stops', person.ok, person);
  // The same walk through the pack of each other unit that has one.
  for (const id of PACK_UNITS.filter((u) => u !== 'L1-U05')) {
    const other = await checkPerson(fresh, BASE, undefined, id);
    record(`practise with a person, the pack of ${id}: the same walk`, other.ok, other);
  }

  const routes = await checkRoutes(browser, fresh, BASE);
  record('routes: no horizontal scroll at 320 px; axe finds nothing serious or critical', routes.ok, routes);

  const latency = await checkFeedbackLatency(fresh, BASE);
  record('answer feedback within 100 ms under 4x CPU throttling', latency.ok, latency);

  if (UPDATE) {
    const update = await checkUpdate(fresh);
    record('update from build N to N+1: waits, shows between exercises only, one reload, no mixed assets', update.ok, update);
  }
} catch (e) {
  record(`run stopped: ${e.message.split('\n')[0]}`, false, String(e.stack ?? e));
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}

record('no request to another origin (SPE-29)', audit.foreign.length === 0, audit.foreign);
record('no console errors', audit.errors.length === 0, audit.errors);
results.clipsFetched = audit.audio.size;
writeFileSync(join(ART, 'verify-browser.json'), `${JSON.stringify({ base: BASE, failures, results }, null, 2)}\n`);
console.log(`verify-browser: ${failures.length ? `${failures.length} failed` : 'all passed'}; ${audit.audio.size} clips fetched; report in ${ART}/verify-browser.json`);
process.exit(failures.length ? 1 : 0);
