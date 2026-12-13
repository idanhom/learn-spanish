#!/usr/bin/env node
/**
 * Renders the PNG icons from the SVG icons with Playwright's Chromium (a screenshot of each SVG at its size):
 * icon-192.png and icon-512.png from icon.svg (transparent corners), icon-maskable-512.png and apple-touch-icon.png
 * (180 px, opaque, as iOS expects) from icon-maskable.svg. Run after editing an SVG: node scripts/render-icons.mjs
 * Chromium setup and its libraries: see scripts/verify/chromium.mjs.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './verify/chromium.mjs';

const DIR = join('public', 'icons');
const OUT = [
  { svg: 'icon.svg', png: 'icon-192.png', size: 192, transparent: true },
  { svg: 'icon.svg', png: 'icon-512.png', size: 512, transparent: true },
  { svg: 'icon-maskable.svg', png: 'icon-maskable-512.png', size: 512, transparent: false },
  { svg: 'icon-maskable.svg', png: 'apple-touch-icon.png', size: 180, transparent: false },
];

const browser = await launch();
try {
  for (const o of OUT) {
    const svg = readFileSync(join(DIR, o.svg), 'utf8').replace('<svg ', `<svg width="${o.size}" height="${o.size}" style="display:block" `);
    const page = await browser.newPage({ viewport: { width: o.size, height: o.size }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.screenshot({ path: join(DIR, o.png), omitBackground: o.transparent, clip: { x: 0, y: 0, width: o.size, height: o.size } });
    await page.close();
    console.log(`render-icons: ${o.png} (${o.size} px)`);
  }
} finally {
  await browser.close();
}
