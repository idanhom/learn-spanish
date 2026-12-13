/** Types for scripts/sw-build.mjs (the tests import it). */
export interface ViteManifestEntry {
  file: string;
  src?: string;
  name?: string;
  isEntry?: boolean;
  isDynamicEntry?: boolean;
  imports?: string[];
  dynamicImports?: string[];
  css?: string[];
  assets?: string[];
}
export type ViteManifest = Record<string, ViteManifestEntry>;

export interface Limits {
  shellBytes: number;
  firstLoadJsBytes: number;
  firstLoadBytes: number;
}
export const LIMITS: Limits;

export function unitFiles(manifest: ViteManifest): string[];
export function firstLoadFiles(manifest: ViteManifest): string[];
export function classify(manifest: ViteManifest, files: readonly string[]): { shell: string[]; units: string[]; firstLoad: string[] };
export function buildId(fileHashes: readonly string[], sha256: (s: string) => string): string;
export function renderWorker(template: string, o: { id: string; shell: readonly string[]; units: readonly string[] }): string;
export function checkBudgets(
  gzipSizes: Readonly<Record<string, number>>,
  files: { shell: readonly string[]; firstLoad: readonly string[] },
  limits?: Limits,
): { totals: { shell: number; firstLoad: number; firstLoadJs: number }; failures: string[] };
