import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { CSP } from '../../vite.config';

const json = (p: string) => JSON.parse(readFileSync(p, 'utf8')) as Record<string, unknown>;
const DASHES = new RegExp(`[${String.fromCharCode(0x2013)}${String.fromCharCode(0x2014)}]`);

describe('scaffold (checklist item 1, ARC-01, S11)', () => {
  test('dependencies are exact pins from the architecture table', () => {
    const pkg = json('package.json') as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
    const expected: Record<string, string> = {
      vite: '8.1.5', typescript: '5.9.3', preact: '10.29.8', '@preact/signals': '2.11.4', 'ts-fsrs': '5.4.2',
      idb: '8.0.4', vitest: '4.1.10', 'fake-indexeddb': '6.2.8', playwright: '1.65.1', 'axe-core': '4.14.1',
      '@types/node': '22.20.7',
    };
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const [name, version] of Object.entries(expected)) expect(all[name], name).toBe(version);
    for (const [name, version] of Object.entries(all)) expect(version, name).toMatch(/^\d+\.\d+\.\d+$/);
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['@preact/signals', 'idb', 'preact', 'ts-fsrs']);
  });

  test('scripts match the build, test and deploy section', () => {
    const { scripts } = json('package.json') as { scripts: Record<string, string> };
    expect(scripts.typecheck).toBe('tsc --noEmit');
    expect(scripts.test).toBe('vitest run');
    expect(scripts.build).toBe('tsc --noEmit && vite build && node scripts/inject-sw.mjs');
    expect(scripts['verify:browser']).toBe('node scripts/verify-browser.mjs');
    expect(scripts['simulate:load']).toBe('SIM=1 vitest run tests/sim');
  });

  test('tsconfig carries the strict flags', () => {
    const { compilerOptions: o } = json('tsconfig.json') as { compilerOptions: Record<string, unknown> };
    for (const flag of ['strict', 'noUnusedLocals', 'noUnusedParameters', 'noImplicitOverride', 'noFallthroughCasesInSwitch',
      'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes', 'verbatimModuleSyntax', 'isolatedModules',
      'resolveJsonModule', 'skipLibCheck', 'noEmit']) expect(o[flag], flag).toBe(true);
    expect(o.jsx).toBe('react-jsx');
    expect(o.jsxImportSource).toBe('preact');
  });

  test('vite base and manifest scope are /learn-spanish/ (ARC-01, S9)', () => {
    expect(readFileSync('vite.config.ts', 'utf8')).toMatch(/base:\s*'\/learn-spanish\/'/);
    const m = json('public/manifest.webmanifest');
    for (const k of ['id', 'start_url', 'scope']) expect(m[k], k).toBe('/learn-spanish/');
  });

  test('CSP allows only the own origin', () => {
    expect(CSP).toContain("default-src 'self'");
    expect(CSP).toContain("connect-src 'self'");
    expect(CSP).not.toMatch(/https?:/);
  });

  test('index.html has no request to another origin', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/preconnect|dns-prefetch|prefetch/);
  });
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('house style', () => {
  test('no em or en dash in source, copy or tests', () => {
    for (const f of [...walk('src'), ...walk('tests/unit'), ...walk('tests/golden')]) {
      expect(DASHES.test(readFileSync(f, 'utf8')), f).toBe(false);
    }
  });

  test('no source file fetches another origin', () => {
    for (const f of walk('src')) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/https?:\/\/(?!idanhom\.github\.io\/learn-spanish\/)[a-z0-9]/i);
    }
  });
});
