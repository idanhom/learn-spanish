import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { AudioManifest } from '../../src/audio/manifest';
import { audioStatus } from '../../src/audio/manifest';
import type { Unit } from '../../src/content/types';
import { slipWords, taskOfBeat } from '../../src/scene/slip';
import { lookup } from '../../src/copy';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const manifest = { ...JSON.parse(readFileSync('content/audio-manifest.json', 'utf8')), ...JSON.parse(readFileSync('content/audio-phrases.json', 'utf8')) } as AudioManifest;
const beats = units.flatMap((u) => (u.play?.scenes ?? []).flatMap((s) => s.beats.map((b) => ({ u, s, b }))));

describe('new words in a scene share one slip (S56)', () => {
  test('every words beat shows all its words, each with a meaning and a clip', () => {
    const slips = beats.flatMap(({ u, b }) => (b.kind === 'words' ? [{ id: b.id, want: b.words, got: slipWords(u, b.words) }] : []));
    expect(slips.length).toBeGreaterThan(0);
    for (const { id, want, got } of slips) {
      expect(got.map((w) => w.id), id).toEqual(want);
      expect(got.length, id).toBeLessThanOrEqual(3);
      for (const w of got) {
        expect(w.gloss_en, w.id).not.toBe('');
        expect(audioStatus(manifest, w.audio), w.id).toBe('clip');
      }
    }
  });

  test('a chunk heard inside a phrase shows that phrase (S47: what is heard is on screen)', () => {
    for (const u of units) {
      for (const lx of u.lexicon) {
        const [w] = slipWords(u, [lx.id]);
        if (w && w.audio !== w.es) expect(w.heard_in, lx.id).toBe(w.audio);
      }
    }
  });

  test('a beat that asks for something says what, and one that only tells does not', () => {
    for (const { b } of beats) {
      if (b.kind === 'fork') continue; // never on screen
      const task = taskOfBeat(b);
      if (b.kind === 'tell' || b.kind === 'grammar' || b.kind === 'end' || b.kind === 'item') expect(task, b.id).toBeNull();
      else {
        expect(lookup(`scene.task.kind.${task?.kind}`), b.id).toBeDefined();
        expect(lookup(`scene.task.how.${task?.how}`), b.id).toBeDefined();
      }
    }
  });
});
