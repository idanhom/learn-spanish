import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

/** Width and height from a PNG's IHDR chunk. */
const pngSize = (p: string) => {
  const b = readFileSync(p);
  expect(b.subarray(1, 4).toString('latin1'), p).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

test('the manifest and index.html name PNG icons that exist at their stated sizes', () => {
  const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as { icons: { src: string; sizes: string; type: string; purpose: string }[] };
  const pngs = m.icons.filter((i) => i.type === 'image/png');
  expect(pngs.map((i) => i.sizes).sort()).toEqual(['192x192', '512x512', '512x512']);
  expect(pngs.some((i) => i.purpose === 'maskable')).toBe(true);
  for (const i of pngs) {
    const [w, h] = pngSize(`public/${i.src}`);
    expect(`${w}x${h}`, i.src).toBe(i.sizes);
  }
  const html = readFileSync('index.html', 'utf8');
  expect(html).toMatch(/rel="apple-touch-icon" href="\/icons\/apple-touch-icon\.png"/);
  expect(pngSize('public/icons/apple-touch-icon.png')).toEqual([180, 180]);
});
