/**
 * Pure helpers of scripts/inject-sw.mjs (app-architecture "Service worker", ARC-03, ARC-04, ARC-29), kept apart so
 * Vitest can test the classification on a sample Vite manifest (tests/fixtures/vite-manifest.json).
 *
 * - Unit packs (`__UNITS__`): manifest entries whose `src` starts with `content/units/`, and the audio manifest
 *   chunk. They are cached on demand, never precached.
 * - Shell (`__SHELL__`): `index.html`, the web manifest, the icons, and every other built file under `assets/`
 *   (the entry chunk with its static imports and CSS, plus the app's own lazy code such as the recorder chunk and
 *   its worklet, so the recorder also works offline; see skill feedback). Source maps are left out.
 * - First load (ARC-29): `index.html`, the entry chunk, its static imports and their CSS.
 * - Never in the shell (ARC-04): audio, images of the content, model files.
 */

export const LIMITS = {
  /** ARC-04: shell precache, compressed */
  shellBytes: 2 * 1024 * 1024,
  /** ARC-29: first load JavaScript, compressed */
  firstLoadJsBytes: 365 * 1024,
  /** ARC-29: first load in total, compressed */
  firstLoadBytes: 730 * 1024,
};

const UNIT_PREFIX = 'content/units/';
const AUDIO_MANIFEST = 'content/audio-manifest.json';
const FORBIDDEN = /^(audio|img|models?)\/|\.(webm|ogg|opus|mp3|m4a|wav|onnx|bin|safetensors|gguf|wasm)$/i;

/** Unit pack files (dist-relative) from a Vite manifest. */
export function unitFiles(manifest) {
  return Object.values(manifest)
    .filter((e) => typeof e.src === 'string' && (e.src.startsWith(UNIT_PREFIX) || e.src === AUDIO_MANIFEST))
    .map((e) => e.file)
    .sort();
}

/** Files of the first load: index.html, the entry chunk, its static imports (recursively) and their CSS. */
export function firstLoadFiles(manifest) {
  const entry = Object.entries(manifest).find(([, e]) => e.isEntry);
  if (!entry) throw new Error('the Vite manifest has no entry');
  const out = new Set(['index.html']);
  const visit = (key) => {
    const e = manifest[key];
    if (!e || out.has(e.file)) return;
    out.add(e.file);
    for (const css of e.css ?? []) out.add(css);
    for (const imp of e.imports ?? []) visit(imp);
  };
  visit(entry[0]);
  return [...out].sort();
}

/**
 * Classify the built files. `files` are dist-relative paths with forward slashes (the whole dist folder); the
 * result lists only the shell and the unit packs. Throws when an audio or model file would land in the shell.
 */
export function classify(manifest, files) {
  const units = unitFiles(manifest);
  const unitSet = new Set(units);
  const first = firstLoadFiles(manifest);
  const shell = new Set(['index.html']);
  for (const f of files) {
    if (f === 'manifest.webmanifest' || f.startsWith('icons/')) shell.add(f);
    else if (f.startsWith('assets/') && !f.endsWith('.map') && !unitSet.has(f)) shell.add(f);
  }
  for (const f of first) shell.add(f);
  const bad = [...shell].filter((f) => FORBIDDEN.test(f));
  if (bad.length) throw new Error(`audio or model files must never be precached (ARC-04): ${bad.join(', ')}`);
  return { shell: [...shell].sort(), units, firstLoad: first };
}

/** BUILD_ID: the first 12 hex digits of SHA-256 over the sorted shell file hashes. `sha256` maps a string to hex. */
export function buildId(fileHashes, sha256) {
  return sha256([...fileHashes].sort().join('\n')).slice(0, 12);
}

/** Fill the worker template. Placeholders are the quoted strings '__BUILD_ID__', '__SHELL__' and '__UNITS__'. */
export function renderWorker(template, { id, shell, units }) {
  for (const p of ['__BUILD_ID__', '__SHELL__', '__UNITS__']) {
    if (!template.includes(`'${p}'`)) throw new Error(`sw.js template lacks '${p}'`);
  }
  return template
    .replace(`'__BUILD_ID__'`, JSON.stringify(id))
    .replace(`'__SHELL__'`, JSON.stringify(shell))
    .replace(`'__UNITS__'`, JSON.stringify(units));
}

/**
 * Budget findings (ARC-04, ARC-29) from compressed sizes per file. Returns the totals and a list of failures, each
 * a sentence naming the budget, the measured size and the limit.
 */
export function checkBudgets(gzipSizes, { shell, firstLoad }, limits = LIMITS) {
  const sum = (fs) => fs.reduce((n, f) => n + (gzipSizes[f] ?? 0), 0);
  const totals = {
    shell: sum(shell),
    firstLoad: sum(firstLoad),
    firstLoadJs: sum(firstLoad.filter((f) => f.endsWith('.js'))),
  };
  const kib = (n) => `${(n / 1024).toFixed(1)} KiB`;
  const failures = [];
  if (totals.shell > limits.shellBytes) failures.push(`shell precache ${kib(totals.shell)} exceeds ${kib(limits.shellBytes)} (ARC-04)`);
  if (totals.firstLoadJs > limits.firstLoadJsBytes) failures.push(`first-load JavaScript ${kib(totals.firstLoadJs)} exceeds ${kib(limits.firstLoadJsBytes)} (ARC-29)`);
  if (totals.firstLoad > limits.firstLoadBytes) failures.push(`first load ${kib(totals.firstLoad)} exceeds ${kib(limits.firstLoadBytes)} (ARC-29)`);
  return { totals, failures };
}
