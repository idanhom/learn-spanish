/**
 * Chromium for verify-browser and the icon renderer (app-architecture "Build, test and deploy"): `CHROMIUM_PATH`,
 * else the newest `~/.cache/ms-playwright/chromium-<n>/chrome-linux<arch>/chrome`, else Playwright's default.
 *
 * Playwright's Chromium needs the system libraries `libnss3` and `libnspr4` (Debian and Ubuntu packages of the same
 * names; Fedora: `nss` and `nspr`). Without root, unpack the packages (`apt-get download`, `dpkg -x`) into
 * `~/.cache/learn-spanish-app/libs`, which is added to the front of `LD_LIBRARY_PATH` when it exists, or point
 * `LD_LIBRARY_PATH` at another folder's `usr/lib/<arch>-linux-gnu`; an existing value is kept.
 */
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

export function findChromium() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(cache)) return undefined;
  const builds = readdirSync(cache)
    .map((d) => /^chromium-(\d+)$/.exec(d))
    .filter(Boolean)
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  for (const [dir] of builds) {
    for (const sub of readdirSync(join(cache, dir))) {
      const exe = join(cache, dir, sub, 'chrome');
      if (sub.startsWith('chrome-linux') && existsSync(exe)) return exe;
    }
  }
  return undefined;
}

/** Unpacked libnss3 and libnspr4 for machines without root (see the header). */
export const LOCAL_LIBS = join(homedir(), '.cache', 'learn-spanish-app', 'libs', 'usr', 'lib',
  process.arch === 'arm64' ? 'aarch64-linux-gnu' : 'x86_64-linux-gnu');

export function browserEnv(env = process.env) {
  const out = { ...env };
  if (existsSync(LOCAL_LIBS)) out.LD_LIBRARY_PATH = [LOCAL_LIBS, env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  return out;
}

export async function launch(args = []) {
  const executablePath = findChromium();
  return chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    args,
    // Keep LD_LIBRARY_PATH and the rest of the environment for the browser process.
    env: browserEnv(),
  });
}
