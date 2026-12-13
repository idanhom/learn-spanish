import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { buildId, checkBudgets, classify, firstLoadFiles, LIMITS, renderWorker, unitFiles, type ViteManifest } from '../../scripts/sw-build.mjs';

const manifest = JSON.parse(readFileSync('tests/fixtures/vite-manifest.json', 'utf8')) as ViteManifest;
const FILES = [
  'index.html', 'manifest.webmanifest', 'sw.js', 'icons/icon.svg', 'icons/icon-192.png',
  'assets/index-DY-ukarr.js', 'assets/index-DY-ukarr.js.map', 'assets/index-BkcoGa--.css', 'assets/vendor-Ab12Cd34.js',
  'assets/vendor-Zz99Yy88.css', 'assets/recorder-CzzFHhHJ.js', 'assets/rms-worklet-C-AajH5y.js',
  'assets/L0-U01-CoyMwbp6.js', 'assets/L0-U02-CR7cBhzo.js', 'assets/audio-manifest-C9Npe0br.js',
  'audio/0a2bc643760b8cef.webm', 'audio/MODEL-CARD.md', 'img/openmoji/1F600.svg',
];
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

describe('inject-sw classification (ARC-03, ARC-04, ARC-29)', () => {
  test('unit packs are the content/units entries and the audio manifest chunk', () => {
    expect(unitFiles(manifest)).toEqual(['assets/L0-U01-CoyMwbp6.js', 'assets/L0-U02-CR7cBhzo.js', 'assets/audio-manifest-C9Npe0br.js']);
  });

  test('first load is index.html, the entry, its static imports and their CSS', () => {
    expect(firstLoadFiles(manifest)).toEqual([
      'assets/index-BkcoGa--.css', 'assets/index-DY-ukarr.js', 'assets/vendor-Ab12Cd34.js', 'assets/vendor-Zz99Yy88.css', 'index.html',
    ]);
  });

  test('the shell holds the app code, manifest and icons; never units, audio, images, maps or the worker', () => {
    const { shell, units } = classify(manifest, FILES);
    expect(shell).toEqual([
      'assets/index-BkcoGa--.css', 'assets/index-DY-ukarr.js', 'assets/recorder-CzzFHhHJ.js', 'assets/rms-worklet-C-AajH5y.js',
      'assets/vendor-Ab12Cd34.js', 'assets/vendor-Zz99Yy88.css', 'icons/icon-192.png', 'icons/icon.svg', 'index.html', 'manifest.webmanifest',
    ]);
    expect(units).toHaveLength(3);
    expect(shell.some((f) => f.startsWith('audio/') || f.startsWith('img/') || f.endsWith('.map') || f === 'sw.js')).toBe(false);
  });

  test('an audio or model file in assets fails the build (ARC-04)', () => {
    expect(() => classify(manifest, [...FILES, 'assets/whisper-tiny.onnx'])).toThrow(/ARC-04/);
    expect(() => classify(manifest, [...FILES, 'assets/clip.webm'])).toThrow(/ARC-04/);
  });

  test('the build id is 12 hex digits over the sorted shell hashes, independent of order', () => {
    const id = buildId(['b 2', 'a 1'], sha);
    expect(id).toMatch(/^[0-9a-f]{12}$/);
    expect(buildId(['a 1', 'b 2'], sha)).toBe(id);
    expect(buildId(['a 1', 'b 3'], sha)).not.toBe(id);
  });

  test('the template placeholders are filled, and a missing one is an error', () => {
    const tpl = "const BUILD_ID = '__BUILD_ID__';\nconst SHELL = '__SHELL__';\nconst UNITS = '__UNITS__';\n";
    const out = renderWorker(tpl, { id: 'abc123def456', shell: ['index.html'], units: ['assets/u.js'] });
    expect(out).toBe('const BUILD_ID = "abc123def456";\nconst SHELL = ["index.html"];\nconst UNITS = ["assets/u.js"];\n');
    expect(() => renderWorker('const X = 1;', { id: 'x', shell: [], units: [] })).toThrow(/__BUILD_ID__/);
    const real = readFileSync('public/sw.js', 'utf8');
    expect(renderWorker(real, { id: 'abc123def456', shell: [], units: [] })).not.toMatch(/__(BUILD_ID|SHELL|UNITS)__'/);
  });

  test('the worker template never skips waiting on install and handles only its own origin', () => {
    const real = readFileSync('public/sw.js', 'utf8');
    const install = real.slice(real.indexOf("addEventListener('install'"), real.indexOf("addEventListener('activate'"));
    expect(install).not.toMatch(/skipWaiting/);
    expect(real).toMatch(/data\.type === 'SKIP_WAITING'\) self\.skipWaiting\(\)/);
    expect(real).not.toMatch(/indexedDB/);
    expect(real).not.toMatch(/https?:\/\//);
  });

  test('budgets fail with a sentence naming the rule', () => {
    const parts = { shell: ['a.js', 'index.html'], firstLoad: ['a.js', 'index.html'] };
    expect(checkBudgets({ 'a.js': 100_000, 'index.html': 500 }, parts).failures).toEqual([]);
    const over = checkBudgets({ 'a.js': LIMITS.firstLoadJsBytes + 1, 'index.html': 500 }, parts);
    expect(over.failures).toHaveLength(1);
    expect(over.failures[0]).toMatch(/first-load JavaScript .* \(ARC-29\)/);
    const big = checkBudgets({ 'a.js': 3 * 1024 * 1024, 'index.html': 0 }, parts);
    expect(big.failures.some((f) => f.includes('ARC-04'))).toBe(true);
  });
});
