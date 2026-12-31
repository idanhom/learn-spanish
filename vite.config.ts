import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { slimManifest } from './src/audio/manifest';

/**
 * Content Security Policy for the production build (ARC-01, SPE-29, APP-13).
 * Injected only at build time: the dev server needs inline scripts for its client.
 * Every source is 'self': no CDN, no web font, no analytics, no other origin.
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "font-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

export function cspPlugin(): Plugin {
  return {
    name: 'learn-spanish-csp',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

/**
 * The audio manifest is a lazy chunk loaded on first audio need (app-architecture "Content loading"). Playback reads
 * only `texts` and each clip's voice, length and word timings, so the provenance fields stay in the repo and out
 * of the chunk (about 150 KiB gzip instead of 330, ARC-29).
 */
export function audioManifestPlugin(): Plugin {
  return {
    name: 'learn-spanish-audio-manifest',
    enforce: 'pre',
    transform(code, id) {
      if (!(id.split('?')[0] ?? '').endsWith('/content/audio-manifest.json')) return null;
      return { code: JSON.stringify(slimManifest(JSON.parse(code))), map: null };
    },
  };
}

export default defineConfig({
  // ARC-01, S9: served at https://idanhom.github.io/learn-spanish/
  base: '/learn-spanish/',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: { target: 'es2022', sourcemap: true, manifest: true },
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
    // A build salt: verify-browser's update flow builds N+1 with a different salt, so the shell and its id change.
    __BUILD_SALT__: JSON.stringify(process.env.BUILD_SALT ?? ''),
  },
  // Automatic JSX runtime with Preact, through Vite 8's Oxc transform (no Babel preset).
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  plugins: [cspPlugin(), audioManifestPlugin()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // A zone with DST, so the scheduling-day tests cross real clock changes (MEM-24).
    env: { TZ: 'America/New_York' },
    // Several tests read or walk the whole course, which grows with every unit: they pass the default 5 s when all
    // files run side by side.
    testTimeout: 30_000,
  },
});
