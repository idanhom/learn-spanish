/** Only the word-card part of the browser check:  node scripts/verify/words-only.mjs  (needs npm run preview). */
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';
import { checkCarrier, checkNewAudio, checkReviewFixes, checkWordCards } from './flows.mjs';
import { readFileSync } from 'node:fs';

const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
const audit = makeAudit(new URL(BASE).origin);
const browser = await launch();
let n = 0;
const fresh = (o = {}) => newContext(browser, audit, `words${++n}`, o);
const unit = JSON.parse(readFileSync('content/units/L0-U01.json', 'utf8'));
const runs = await Promise.all([
  checkWordCards(fresh, BASE, (page, name) => page.screenshot({ path: `artifacts/${name}.png`, fullPage: true })),
  checkCarrier(fresh, BASE), checkNewAudio(fresh, BASE), checkReviewFixes(fresh, BASE, unit),
]);
await browser.close();
console.log(JSON.stringify(runs, null, 1));
console.log('ok', runs.map((r) => r.ok), 'errors', audit.errors.length);
process.exit(runs.every((r) => r.ok) && !audit.errors.length ? 0 : 1);
