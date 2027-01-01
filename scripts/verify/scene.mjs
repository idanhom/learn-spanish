/**
 * Plays every unit's scenes through the UI (S48):  node scripts/verify/scene.mjs [unit] [session ...]  (needs npm run preview).
 * One browser context per scene, side by side, each with the sessions before it done. A typed answer is wrong the
 * first time and right the second, so is the first sound tap, a picked line and a place on the map go through every choice that comes back, and
 * each scene is reloaded once in the middle. Checked: every line was heard, nothing says "No audio yet", nothing
 * scrolls sideways, every typed answer has a hint of first letters (S61) that comes before the full answer, a Grammar row (S62) is only where it belongs and its card opens and closes, the learner's own line stands above the reply with its mark (S63), a detail to catch by ear is not on screen, and the finished scene completed its session.
 * `checkCarried` plays scene 1 of L1-U04 into its scene 3, where Mariana remembers what the learner said, and the
 * choices in REMEMBERED into the next unit, where somebody remembers them (S52).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';
import { runWelcome } from './flows.mjs';

const unitFile = (id) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8'));
/** The units with scenes, in course order, each with all its sessions' numbers. */
const played = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => unitFile(f.slice(0, -5))).filter((u) => u.play);
const unitOf = (scene) => scene.id.split('.')[1];
/** The clip text of a word on a slip (src/exercises/texts.ts `lexemeAudio`). */
const clipOf = (lx) => (lx.kind !== 'word' && lx.audio_es) || `${lx.article ? `${lx.article} ` : ''}${lx.es}${lx.feminine ? `, la ${lx.feminine}` : ''}`;
/** Never a number: digits are read as number words, so "99" holds the answer "nueve". */
const WRONG = 'zzz';
const fill = (pattern) => pattern.replace('conchas y {a}', 'conchas y un agua').replace('{a}', 'la cocina').replace('{b}', 'es muy').replace('{name}', 'Sam');

/** Opens the unit page and starts the scene; `done`: sessions to mark as finished first. */
async function openScene(page, base, scene, done) {
  await page.goto(`${base}?debug=1#/unit/${unitOf(scene)}`);
  await page.waitForFunction(() => window.__ls !== undefined);
  // The hook is there before the course is loaded; until then it marks nothing and answers 0.
  for (let n = 0; done.length && !(await page.evaluate(([u, ns]) => window.__ls.completeSessions(u, ns), [unitOf(scene), done])); n++) {
    if (n > 60) throw new Error('the course did not load');
    await page.waitForTimeout(250);
  }
  await page.locator(`.unit-rows [data-session="${scene.session}"]`).getByRole('button', { name: /^Play (the scene|it again)$/ }).click({ timeout: 30_000 });
  await page.waitForSelector('.scene-beat');
}

/**
 * The Grammar row (S62): on a line that names a pattern, once per pattern in a scene, and on no other beat, so never
 * above a question. With `shoot`, its card is opened too: it marks the line, holds its rows with their clips, fits the
 * screen, leaves the main button in sight, and closes with the same tap. Returns what is wrong, or nothing.
 */
async function grammarRow(page, scene, b, path, shoot) {
  const patternOf = (id) => scene.beats.find((x) => x.id === id)?.pattern?.id;
  const due = b.kind === 'line' && b.pattern && !path.some((id) => id !== b.id && patternOf(id) === b.pattern.id);
  const row = page.locator('.gram-row');
  if ((await row.count()) !== Number(Boolean(due))) return due ? 'no row' : 'a row where none belongs';
  if (!due || !shoot) return undefined;
  const card = page.locator('.gram-card');
  if (await card.isVisible()) return 'open before the tap';
  await row.click();
  await shoot(`scene-${unitOf(scene)}-${scene.session}-${b.id}-grammar`);
  const rows = await card.locator('.gram-rows li').count();
  if (rows < 2) return `${rows} examples`;
  // After the reload in the middle, a play button waits for the list of clips.
  await card.locator('.btn-play').nth(rows - 1).waitFor({ timeout: 5000 }).catch(() => undefined);
  const plays = await card.locator('.btn-play').count();
  if (plays !== rows) return `${plays} play buttons for ${rows} examples: ${await card.locator('.gram-rows').textContent()}`;
  if ((await card.locator('mark').count()) < rows) return 'an example without its mark';
  if (!(await page.locator('.line-es mark').count())) return 'no mark in the line';
  if (!(await page.locator('main .btn-primary').last().isVisible())) return 'no main button';
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) return 'too wide';
  const note = card.getByRole('button', { name: 'Show the full note' });
  if (await note.count()) {
    await note.click();
    if (!(await card.locator('.note-para').count())) return 'an empty note';
  }
  await row.click();
  if (await card.isVisible()) return 'still open after the second tap';
  // The tick comes once the event is saved. With it the row is at its widest, and still holds everything on one line.
  if (!(await page.locator('.gram.is-read').waitFor({ timeout: 5000 }).then(() => true, () => false))) return 'no tick';
  return (await row.evaluate((el) => el.offsetHeight)) > 46 ? 'the row takes two lines' : undefined;
}

/** `pick(beat, visit)`: the line to tap, else each in turn; `careful`: no deliberate mistakes. */
async function playScene(page, base, scene, { shoot = async () => undefined, pick, careful = false, reload = true, until } = {}) {
  const out = { beats: [], silent: [], wide: [], noAudio: [], given: [], untold: [], slips: [], unhinted: [], rows: [], mine: [], reloaded: null, done: false };
  const visits = {};
  let taps = 0;
  /** What was just said and the mark it must get (S63) */
  let said = null;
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
    if (visit === 0) await shoot(page, `scene-${unitOf(scene)}-${scene.session}-${id}`, b);
    const mine = await myLine(page, said);
    if (mine) out.mine.push(`${id}: ${mine}`);
    said = null;
    if (b.kind === 'end' || id === until) break;
    // What a beat asks for is said above it (S53, S56).
    const chip = { line: 'Listen', words: 'New', ask: 'Your turn', note: 'Your turn', place: 'Your turn' }[b.kind];
    if (chip && (await page.locator('.scene-beat .task-kind').allTextContents()).join() !== chip) out.untold.push(id);
    const wrong = await grammarRow(page, scene, b, out.beats, visit === 0 && ((name) => shoot(page, name, b)));
    if (wrong) out.rows.push(`${id}: ${wrong}`);
    if (b.kind === 'line') {
      const heard = await page.waitForFunction((es) => window.__ls.clips().at(-1)?.text === es, b.es, { timeout: 5000 }).then(() => true, () => false);
      if (!heard) out.silent.push(id);
      if (b.by_ear && (await page.locator('.bubble').textContent()).includes(b.es)) out.given.push(id);
      await primary();
    } else if (b.kind === 'words') {
      // One slip with every word; its words play one after the other, and one tap goes on.
      const rows = await page.locator('.slip li').count();
      const last = clipOf(unitFile(unitOf(scene)).lexicon.find((l) => l.id === b.words.at(-1)));
      const heard = visit > 0 || await page.waitForFunction((es) => window.__ls.clips().at(-1)?.text === es, last, { timeout: 6000 * b.words.length }).then(() => true, () => false);
      if (rows !== b.words.length || !heard) out.slips.push(id);
      await primary();
    } else if (b.kind === 'item') {
      if (['stress_tap', 'choice', 'structured_input'].includes(b.item.type)) {
        // A sound tap (S60) or a question after a note (S66). The first one of a scene is wrong, so that the reply to a miss is seen too.
        const slip = !careful && taps++ === 0;
        const buttons = page.locator('.trial .option-btn');
        if (b.item.type === 'stress_tap') {
          // By place: the syllables keep their order, and the buttons do not show them.
          await buttons.nth((b.item.stressed + Number(slip)) % b.item.syllables.length).click();
        } else {
          // By label: the options are shuffled, and each button also shows its place, so "3" in place 1 reads "13".
          const label = b.item.options[(b.item.answer + Number(slip)) % b.item.options.length];
          await buttons.filter({ has: page.locator('.option-body').getByText(label, { exact: true }) }).click();
        }
      } else {
        await page.fill('.trial input.field-input', b.item.answers[0]);
        await page.keyboard.press('Enter');
        await page.locator('.trial input.field-input:not([disabled])').waitFor({ state: 'detached' }).catch(() => undefined);
      }
      await primary();
    } else if (b.kind === 'place') {
      // The way that leads on is tried last.
      const all = b.expect.map((_, i) => i).sort((x, y) => Number(leadsBack(scene, b.expect[y].next, id)) - Number(leadsBack(scene, b.expect[x].next, id)));
      const order = careful ? all.slice(-1) : all;
      await page.locator('.scene-beat .option-btn').nth(order[Math.min(visit, order.length - 1)]).click();
    } else if (b.kind === 'ask' && b.options) {
      const want = pick?.(b, visit) ?? b.options[visit % b.options.length];
      const hit = b.expect.find((e) => fits(want, e.patterns));
      said = { text: want, mark: b.choice ? 'choice' : hit && hit.fits !== false && !comesBack(scene, hit.next, id) ? 'good' : 'none' };
      await page.locator('.scene-beat .option-btn', { hasText: want }).click();
    } else if (b.kind === 'ask' || b.kind === 'note') {
      const right = b.kind === 'note' ? b.answers : b.expect.filter((e) => !e.also).map((e) => fill(e.patterns[0]));
      const tries = careful ? right : [WRONG, ...right];
      if (!careful && visit === 0) {
        const answer = page.getByRole('button', { name: 'Show the answer' });
        const early = await answer.count();
        await page.locator('.scene-beat').getByRole('button', { name: 'Hint', exact: true }).click();
        const letters = await page.locator('.scene-beat .first-letters').textContent();
        if (early || !letters.includes('_') || (await answer.count()) !== Number(b.kind === 'ask')) out.unhinted.push(id);
        await shoot(page, `scene-${unitOf(scene)}-${scene.session}-${id}-hint`, b);
      }
      const typed = tries[Math.min(visit, tries.length - 1)];
      // Any word can be a name or a country: where a lone word is an answer, the wrong one is understood too.
      const anyWord = b.kind === 'ask' && b.expect.some((e) => e.patterns.includes('{a}'));
      if (b.kind === 'ask') said = { text: typed, mark: typed !== WRONG ? 'good' : anyWord ? 'understood' : 'none' };
      await page.fill('.scene-beat input.field-input', typed);
      await page.keyboard.press('Enter');
      if (reload && out.reloaded === null && n > Math.min(20, scene.beats.length / 4) && visit === 0) {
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
    out.done = await page.evaluate(([u, id]) => window.__ls.finished(u, id), [unitOf(scene), scene.id]);
  }
  return out;
}

/** Words only, without accents: enough to tell which of the lines to tap a pattern means. */
const plain = (text) => ` ${text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]+/g).join(' ')} `;
const fits = (text, patterns) => patterns.some((p) => plain(text).includes(plain(p)));

/** The learner's own line stands above the reply with the right mark, and nowhere else. Returns what is wrong, or nothing. */
async function myLine(page, said) {
  const line = page.locator('.my-line');
  if ((await line.count()) !== Number(Boolean(said))) return said ? 'my line is gone' : 'a line nobody said';
  if (!said) return undefined;
  if (!(await line.textContent()).includes(said.text)) return `not what was said: ${said.text}`;
  return (await page.locator(`.my-line.is-${said.mark}`).count()) ? undefined : `"${said.text}" should be marked ${said.mark}: ${await line.getAttribute('class')}`;
}

/** True when the reply `from` can come back to the question `to` before the learner says anything else. */
function comesBack(scene, from, to, seen = new Set()) {
  if (from === to) return true;
  const b = scene.beats.find((x) => x.id === from);
  if (seen.has(from) || !['line', 'tell', 'words', 'grammar', 'fork'].includes(b.kind)) return false;
  seen.add(from);
  return (b.kind === 'fork' ? [b.yes, b.no] : [b.next]).some((x) => comesBack(scene, x, to, seen));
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

/** `only`: `{ unit, sessions }`, else every scene of every unit. Six at a time: more would make the clips late. */
export async function checkScenes(freshContext, base, shoot, only = {}) {
  const one = async (scene) => {
    const ctx = await freshContext({ skipWelcome: true });
    try {
      const page = await ctx.newPage();
      await page.setViewportSize({ width: 360, height: 740 });
      await openScene(page, base, scene, unitFile(unitOf(scene)).sessions.map((s) => s.n).filter((n) => n < scene.session));
      const r = await playScene(page, base, scene, { shoot });
      return { ...r, ok: r.done && r.reloaded === 'same' && ![r.silent, r.wide, r.noAudio, r.given, r.untold, r.slips, r.unhinted, r.rows, r.mine].some((x) => x.length) };
    } catch (e) {
      return { ok: false, error: String(e).slice(0, 600) };
    } finally {
      await ctx.close();
    }
  };
  const todo = played.filter((u) => !only.unit || u.id === only.unit).flatMap((u) => u.play.scenes).filter((s) => !only.sessions?.length || only.sessions.includes(s.session));
  const all = [];
  const lane = async (k) => {
    for (let i = k; i < todo.length; i += 6) all[i] = await one(todo[i]);
  };
  await Promise.all([0, 1, 2, 3, 4, 5].map(lane));
  return { ok: all.every((r) => r.ok), scenes: Object.fromEntries(todo.map((s, i) => [s.id, all[i]])) };
}

/** A new learner: the welcome opens scene 1 of the first unit, and its end closes the first session. */
export async function checkFirstScene(freshContext, base) {
  const ctx = await freshContext();
  try {
    const page = await ctx.newPage();
    await page.goto(`${base}?debug=1`);
    const welcome = await runWelcome(page, async () => undefined);
    await page.waitForSelector('.scene-beat', { timeout: 15_000 });
    const r = await playScene(page, base, unitFile('L0-U01').play.scenes[0], { careful: true, reload: false });
    const closed = await page.waitForSelector('.btn-primary:has-text("Done for today")', { timeout: 15_000 }).then(() => true, () => false);
    const offer = await page.locator('.setup-offer').count();
    return { ok: welcome.ok && r.done && closed && offer === 1, welcome: welcome.ok, done: r.done, closed, offer };
  } catch (e) {
    return { ok: false, error: String(e).slice(0, 600) };
  } finally {
    await ctx.close();
  }
}

/** Choices of one unit that come back in the next: [unit, session, flag], [unit, session, the beat only that flag opens]. */
const REMEMBERED = [
  [['L0-U01', 4, 'window:greeted'], ['L0-U02', 1, 'waves']],
  [['L0-U02', 1, 'rules:nodded'], ['L0-U03', 1, 'nick-n']],
  // Typed, not picked: careful play gives the first hoped answer, and that is the joke.
  [['L0-U03', 1, 'origin:joked'], ['L0-U04', 1, 'b-joke']],
  [['L0-U04', 3, 'beto:quiet'], ['L0-U05', 1, 'b-shy']],
  [['L0-U04', 3, 'beto:defended'], ['L0-U05', 4, 'stairs-def']],
  [['L0-U05', 6, 'notebook:noticed'], ['L0-U06', 1, 'r-noticed']],
  [['L0-U05', 6, 'notebook:unseen'], ['L0-U06', 1, 'r-unseen']],
  [['L0-U06', 5, 'stairs:first'], ['L1-U01', 4, 'r-first']],
  [['L0-U06', 5, 'stairs:after'], ['L1-U01', 4, 'r-after']],
  [['L1-U01', 1, 'cover:yes'], ['L1-U02', 1, 'r-cover']],
  [['L1-U01', 1, 'cover:no'], ['L1-U02', 1, 'r-nocover']],
  // Set and read in one unit: the choice of the second scene returns in the last.
  [['L1-U02', 2, 'ernesto:open'], ['L1-U02', 6, 'r-open']],
  [['L1-U02', 2, 'ernesto:guarded'], ['L1-U02', 6, 'r-guard']],
  [['L1-U02', 2, 'ernesto:open'], ['L1-U03', 2, 'r-open']],
  [['L1-U02', 2, 'ernesto:guarded'], ['L1-U03', 2, 'r-guard']],
  // From five units back: Beto greets the learner with their own words of the first morning.
  [['L0-U02', 1, 'rules:admitted'], ['L1-U03', 1, 'r-adm']],
  [['L0-U02', 1, 'rules:nodded'], ['L1-U03', 1, 'r-nod']],
  [['L1-U03', 5, 'photo:asked'], ['L1-U04', 1, 'r-asked']],
  [['L1-U03', 5, 'photo:rested'], ['L1-U04', 1, 'r-rested']],
  [['L0-U06', 5, 'stairs:first'], ['L1-U04', 2, 'r-first']],
  [['L0-U06', 5, 'stairs:after'], ['L1-U04', 2, 'r-after']],
  [['L1-U04', 1, 'kitchen:kept'], ['L1-U05', 1, 'kept-t']],
  [['L1-U04', 1, 'kitchen:told'], ['L1-U05', 1, 'told-t']],
  [['L1-U04', 4, 'side:lupe'], ['L1-U05', 1, 's-l-t']],
  [['L1-U04', 4, 'side:mariana'], ['L1-U05', 1, 's-m-t']],
  // From seven units back: the twelve pesos.
  [['L0-U04', 3, 'beto:defended'], ['L1-U05', 5, 'def-t']],
  [['L0-U04', 3, 'beto:quiet'], ['L1-U05', 5, 'qui-t']],
  [['L1-U05', 1, 'song:beto'], ['L1-U05', 6, 'sb-t']],
  [['L1-U05', 1, 'song:lupe'], ['L1-U05', 6, 'sl-t']],
  [['L1-U05', 1, 'song:beto'], ['L1-U06', 1, 'sb-t']],
  [['L1-U05', 1, 'song:lupe'], ['L1-U06', 1, 'sl-t']],
  [['L1-U01', 1, 'cover:yes'], ['L1-U06', 1, 'cy-t']],
  [['L1-U01', 1, 'cover:no'], ['L1-U06', 1, 'cn-t']],
  // From the very first unit: what the man at the window heard.
  [['L0-U01', 4, 'window:greeted'], ['L1-U06', 2, 'wg-t']],
  [['L0-U01', 4, 'window:asked'], ['L1-U06', 2, 'wa-t']],
  [['L0-U01', 4, 'window:silent'], ['L1-U06', 2, 'ws-t']],
  [['L1-U02', 2, 'ernesto:open'], ['L1-U06', 2, 'eo-t']],
  [['L1-U02', 2, 'ernesto:guarded'], ['L1-U06', 2, 'eg-t']],
  [['L0-U04', 3, 'beto:defended'], ['L1-U07', 1, 'bd-t']],
  [['L0-U04', 3, 'beto:quiet'], ['L1-U07', 1, 'bq-t']],
  [['L1-U04', 4, 'side:mariana'], ['L1-U07', 1, 'sm-t']],
  [['L1-U04', 4, 'side:lupe'], ['L1-U07', 1, 'sl-t']],
  [['L1-U04', 4, 'side:talk'], ['L1-U07', 1, 'st-t']],
  [['L1-U06', 1, 'visits:promised'], ['L1-U07', 7, 'vp-t']],
  [['L1-U06', 1, 'visits:refused'], ['L1-U07', 7, 'vr-t']],
  [['L1-U03', 5, 'photo:asked'], ['L1-U08', 1, 'pa-t']],
  [['L1-U03', 5, 'photo:rested'], ['L1-U08', 1, 'pr-t']],
  [['L1-U07', 7, 'letter:told'], ['L1-U08', 3, 'lt-t']],
  [['L1-U07', 7, 'letter:kept'], ['L1-U08', 3, 'lk-t']],
  [['L1-U05', 1, 'song:beto'], ['L1-U08', 4, 'sb-t']],
  [['L1-U05', 1, 'song:lupe'], ['L1-U08', 4, 'sl-t']],
];
async function checkRemembered(freshContext, base, [[u1, s1, flag], [u2, s2, beat]]) {
  const [first, second] = [unitFile(u1).play.scenes[s1 - 1], unitFile(u2).play.scenes[s2 - 1]];
  const ctx = await freshContext({ skipWelcome: true });
  try {
    const page = await ctx.newPage();
    await openScene(page, base, first, unitFile(u1).sessions.map((s) => s.n).filter((n) => n < s1));
    // Only the turn that sets the flag is steered; any other tapped turn goes through its lines until one leads on.
    const chosen = (b) => {
      const set = b.expect.find((e) => e.flag === flag);
      return set && b.options.find((o) => fits(o, set.patterns));
    };
    const a = await playScene(page, base, first, { careful: true, reload: false, pick: chosen });
    await openScene(page, base, second, unitFile(u2).sessions.map((s) => s.n).filter((n) => n < s2));
    const z = await playScene(page, base, second, { careful: true, reload: false, until: beat });
    return { ok: a.done && z.beats.at(-1) === beat, beats: z.beats };
  } catch (e) {
    return { ok: false, error: String(e).slice(0, 600) };
  } finally {
    await ctx.close();
  }
}

export async function checkCarried(freshContext, base) {
  const [within, ...across] = await Promise.all([checkWithin(freshContext, base), ...REMEMBERED.map((r) => checkRemembered(freshContext, base, r))]);
  return { ok: within.ok && across.every((r) => r.ok), within, across };
}

async function checkWithin(freshContext, base) {
  const { scenes } = unitFile('L1-U04').play;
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
  const args = process.argv.slice(2);
  const only = { unit: args.find((a) => a.includes('-')), sessions: args.map(Number).filter(Boolean) };
  const part = args.length > 0;
  const audit = makeAudit(new URL(BASE).origin);
  const browser = await launch();
  const fresh = (o = {}) => newContext(browser, audit, 'scene', o);
  const shoot = (page, name, b) => {
    // An open card is shot as the learner sees it, with the main button over the end of the page.
    if (name.endsWith('-grammar')) return page.screenshot({ path: `artifacts/${name}.png` });
    return b.kind === 'line' && !b.by_ear && !b.setting ? undefined : page.screenshot({ path: `artifacts/${name}.png`, fullPage: true });
  };
  const [r, c] = await Promise.all([checkScenes(fresh, BASE, shoot, only), part ? { ok: true } : checkCarried(fresh, BASE)]);
  await browser.close();
  for (const [id, s] of Object.entries(r.scenes)) console.log(id, JSON.stringify({ ...s, beats: s.beats?.length, last: s.beats?.at(-1) }));
  console.log('carried', JSON.stringify(c));
  console.log('ok', r.ok && c.ok, 'errors', JSON.stringify(audit.errors).slice(0, 800));
  process.exit(r.ok && c.ok && !audit.errors.length ? 0 : 1);
}
