/**
 * Lazy audio manifest (app-architecture "Content loading"): `content/audio-manifest.json` is its own chunk,
 * imported on first audio need. When the file is absent every string shows its text with "no audio yet".
 */
import { signal } from '@preact/signals';
import { slimManifest, type AudioManifest } from './manifest';

const modules = import.meta.glob('/content/audio-manifest.json', { import: 'default' });
/** The phrase table (S37) travels with the manifest: it only matters once clips can play. Absent file: no table. */
const tables = import.meta.glob('/content/audio-phrases.json', { import: 'default' });

/** undefined until loaded; null when there is no manifest. */
export const manifest = signal<AudioManifest | null | undefined>(undefined);

let pending: Promise<AudioManifest | null> | undefined;
let loaded: AudioManifest | null = null;
let learner: string | undefined;

/**
 * The learner's name, for the lines that hold it (open item 18a): their clip says the default name, and the lookup
 * finds it once the screen has filled the learner's own name in. The loaded manifest keeps the name, and the signal
 * gets a fresh copy so that the play buttons on screen follow a change of name.
 */
export function setSpokenName(name: string | undefined): void {
  if (name === learner) return;
  learner = name;
  if (!loaded) return;
  loaded.name = name;
  manifest.value = { ...loaded };
}

export function loadManifest(): Promise<AudioManifest | null> {
  pending ??= (async () => {
    const load = Object.values(modules)[0];
    if (!load) return null;
    try {
      const table = Object.values(tables)[0];
      return slimManifest(await load(), table ? await table().catch(() => undefined) : undefined);
    } catch {
      return null;
    }
  })().then((m) => {
    if (m && learner !== undefined) m.name = learner;
    loaded = m;
    manifest.value = m;
    return m;
  });
  return pending;
}
