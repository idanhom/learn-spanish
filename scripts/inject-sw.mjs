#!/usr/bin/env node
/**
 * Fills dist/sw.js from the public/sw.js template (app-architecture "Service worker", ARC-03, ARC-04, ARC-29).
 * Usage: node scripts/inject-sw.mjs [distDir]   (default dist; verify-browser passes dist-next for build N+1)
 *
 * Reads <dist>/.vite/manifest.json, classifies the built files into the shell (precached) and the unit packs
 * (cached on demand) with scripts/sw-build.mjs, computes the build id from the shell file hashes, measures gzip
 * sizes, writes <dist>/sw.js and <dist>/.vite/sw-report.json, and exits 1 when the shell or the first load exceeds
 * its budget. Audio and model files are never precached.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { buildId, checkBudgets, classify, LIMITS, renderWorker } from './sw-build.mjs';

const dist = process.argv[2] ?? 'dist';
const sha = (data) => createHash('sha256').update(data).digest('hex');
const kib = (n) => `${(n / 1024).toFixed(1)} KiB`;

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [relative(dist, p).split(sep).join('/')];
  });
}

function fail(msg) {
  console.error(`inject-sw: ${msg}`);
  process.exit(1);
}

let manifest;
try {
  manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8'));
} catch (e) {
  fail(`cannot read ${dist}/.vite/manifest.json (build.manifest must be true): ${e.message}`);
}

const files = walk(dist).filter((f) => !f.startsWith('.vite/') && f !== 'sw.js');
let parts;
try {
  parts = classify(manifest, files);
} catch (e) {
  fail(e.message);
}
const missing = [...parts.shell, ...parts.units].filter((f) => !files.includes(f));
if (missing.length) fail(`files named by the manifest are missing from ${dist}: ${missing.join(', ')}`);

const gzip = {};
const hashes = [];
for (const f of new Set([...parts.shell, ...parts.units])) {
  const buf = readFileSync(join(dist, f));
  gzip[f] = gzipSync(buf, { level: 9 }).length;
  if (parts.shell.includes(f)) hashes.push(`${f} ${sha(buf)}`);
}
const id = buildId(hashes, sha);
const { totals, failures } = checkBudgets(gzip, parts, LIMITS);

let template;
try {
  template = readFileSync(join(dist, 'sw.js'), 'utf8');
} catch {
  fail(`${dist}/sw.js is missing: public/sw.js is the template`);
}
if (!template.includes(`'__BUILD_ID__'`)) fail(`${dist}/sw.js was already filled; run vite build again`);
writeFileSync(join(dist, 'sw.js'), renderWorker(template, { id, shell: parts.shell, units: parts.units }));

const report = {
  buildId: id,
  shell: { files: parts.shell.length, gzipBytes: totals.shell, limitBytes: LIMITS.shellBytes },
  firstLoad: { files: parts.firstLoad, gzipBytes: totals.firstLoad, jsGzipBytes: totals.firstLoadJs, limitBytes: LIMITS.firstLoadBytes, jsLimitBytes: LIMITS.firstLoadJsBytes },
  units: { files: parts.units.length, gzipBytes: parts.units.reduce((n, f) => n + gzip[f], 0) },
  failures,
};
writeFileSync(join(dist, '.vite', 'sw-report.json'), `${JSON.stringify(report, null, 2)}\n`);

console.log(`inject-sw: build ${id}`);
console.log(`  shell      ${String(parts.shell.length).padStart(3)} files  ${kib(totals.shell).padStart(10)} gzip  (budget ${kib(LIMITS.shellBytes)}, ARC-04)`);
console.log(`  first load ${String(parts.firstLoad.length).padStart(3)} files  ${kib(totals.firstLoad).padStart(10)} gzip  (budget ${kib(LIMITS.firstLoadBytes)}, ARC-29)`);
console.log(`    of it JS                ${kib(totals.firstLoadJs).padStart(10)} gzip  (budget ${kib(LIMITS.firstLoadJsBytes)}, ARC-29)`);
console.log(`  unit packs ${String(parts.units.length).padStart(3)} files  ${kib(report.units.gzipBytes).padStart(10)} gzip  (cached on demand)`);
if (failures.length) fail(`over budget: ${failures.join('; ')}`);
