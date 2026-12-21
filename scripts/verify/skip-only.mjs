/** Only the skip-ahead part of the browser check, for work on it:  node scripts/verify/skip-only.mjs  (needs npm run preview). */
import { makeAudit, newContext } from './audit.mjs';
import { launch } from './chromium.mjs';
import { makeShooter } from './shots.mjs';
import { checkSkip } from './skip.mjs';

const BASE = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/learn-spanish/';
const audit = makeAudit(new URL(BASE).origin);
const browser = await launch();
let n = 0;
const overflow = [];
const out = await checkSkip((o = {}) => newContext(browser, audit, `skip${++n}`, o), BASE, async (p, kind) => {
  const s = makeShooter(p, 'artifacts');
  await s.shoot(kind);
  overflow.push(...s.out.overflow);
});
await browser.close();
console.log(JSON.stringify({ ...out, overflow, errors: audit.errors, foreign: audit.foreign }, null, 1));
process.exit(out.ok && !overflow.length && !audit.errors.length && !audit.foreign.length ? 0 : 1);
