/**
 * Every place and person a scene names has a drawing and a line for a screen reader. The validator checks a speaker
 * against the cast and does not look at settings, so a scene could name a place that is drawn as nothing.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { lookup } from '../../src/copy';
import { PERSONS } from '../../src/scene/art/People';
import { SETTINGS } from '../../src/scene/art/places';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const beats = units.flatMap((u) => (u.play?.scenes ?? []).flatMap((s) => s.beats.map((b) => ({ at: `${s.id}#${b.id}`, b }))));

describe('the picture of a scene', () => {
  test('the places the story goes to are drawn: the fonda and its street, and a café, a supermarket, a market and a bus stop', () => {
    for (const s of ['fonda', 'street', 'kitchen', 'cafe', 'super', 'market', 'bus_stop']) expect(SETTINGS, s).toContain(s);
    for (const s of SETTINGS) expect(lookup(`scene.settings.${s}`), s).toBeTypeOf('string');
  });

  test('every setting a scene names is one of them', () => {
    const unknown = beats.filter(({ b }) => b.setting !== undefined && !(SETTINGS as readonly string[]).includes(b.setting)).map(({ at, b }) => `${at}: ${b.setting}`);
    expect(unknown).toEqual([]);
  });

  test('everybody who speaks or stands in a picture is drawn, don Ernesto included', () => {
    expect(PERSONS).toContain('ernesto');
    const who = beats.flatMap(({ at, b }) => [...(b.kind === 'line' ? [b.speaker] : []), ...(b.people ?? []).map((p) => p.who)].map((w) => ({ at, w })));
    expect(who.length).toBeGreaterThan(100);
    expect(who.filter(({ w }) => !(PERSONS as readonly string[]).includes(w)).map(({ at, w }) => `${at}: ${w}`)).toEqual([]);
  });
});
