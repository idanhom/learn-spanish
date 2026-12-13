import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { audioKey, itemStrings, voicedStrings } from '../../src/audio/keys';
import { audioStatus, chooseClip, clipUrl, playDeadline, reviewCounts, slimManifest, voiceOf, type AudioManifest } from '../../src/audio/manifest';
import { content } from '../../src/content';
import type { ChoiceItem, ClozeItem, Unit } from '../../src/content/types';
import { stamp } from './helpers/logs';
import { fixtureUnit } from './helpers/planner';

const raw = JSON.parse(readFileSync('content/audio-manifest.json', 'utf8')) as unknown;

describe('audio keys mirror voiced_strings', () => {
  let units: Unit[];
  beforeAll(async () => {
    units = [...(await content.loadAll()).values()];
  });

  test('the voiced strings of the real units are exactly the manifest texts', () => {
    const m = slimManifest(raw);
    const keys = new Set(units.flatMap((u) => voicedStrings(u).map((s) => s.text)));
    expect(units.length).toBe(11);
    expect([...keys].filter((k) => !(k in m.texts))).toEqual([]);
    expect(Object.keys(m.texts).filter((k) => !keys.has(k))).toEqual([]);
  });

  test('keys are NFC and trimmed; {name} strings, patterns, cued keywords and error options are never voiced', () => {
    expect(audioKey(' Café ')).toBe('Café');
    const keys = voicedStrings(fixtureUnit).map((s) => s.text);
    expect(keys.some((k) => k.includes('{'))).toBe(false);
    const cued = fixtureUnit.dialogues.flatMap((d) => d.nodes.flatMap((n) => n.support?.cued ?? []));
    for (const c of cued) expect(voicedStrings(fixtureUnit).some((s) => s.text === c && s.loc.includes(' cued'))).toBe(false);
    const choice: ChoiceItem = {
      id: 'it.x', type: 'choice', skill: 'reading', explain_en: 'x', options: ['Buenas tardes.', 'Buenas tarde.'], options_lang: 'es',
      answer: 0, error_options: [1], prompt_es: '___, señora.', targets: [],
    };
    const strings = itemStrings('U', 'act', choice);
    expect(strings.find((s) => s.text === 'Buenas tarde.')?.role).toBe('error');
    expect(strings.find((s) => s.loc.endsWith('prompt_es'))?.text).toBe('Buenas tardes., señora.');
  });

  test('a cloze is voiced completed with its first answer; a lexeme with its article and feminine', () => {
    const cloze: ClozeItem = { id: 'it.c', type: 'cloze', explain_en: 'x', text_es: 'Mi ___ es Ana.', answers: ['nombre', 'nombre propio'], targets: [] };
    const s = itemStrings('U', 'act', cloze);
    expect(s.find((x) => x.loc.endsWith('completed'))?.text).toBe('Mi nombre es Ana.');
    expect(s.filter((x) => x.loc.endsWith(' answer')).map((x) => x.role)).toEqual(['produce', 'alt']);
    const unit = { ...fixtureUnit, lexicon: [{ ...fixtureUnit.lexicon[0], id: 'lx.vecino', es: 'vecino', article: 'el', feminine: 'vecina' }] } as Unit;
    expect(voicedStrings(unit).some((v) => v.text === 'el vecino, la vecina')).toBe(true);
  });
});

describe('clip lookup', () => {
  const m: AudioManifest = {
    texts: { 'la señora': ['a', 'b', 'c'], 'Hola.': ['l1', 'p1'] },
    clips: { a: { voice: 'v-tere', ms: 1 }, b: { voice: 'v-beto', ms: 1 }, c: { voice: 'v-lupe', ms: 1 }, l1: { voice: 'v-learner', ms: 1 }, p1: { voice: 'v-lupe', ms: 1 } },
  };

  test('prefers the speaker voice, else rotates by earlier reviews (LIS-25)', () => {
    expect(chooseClip(m, 'Hola.', { voice: 'v-learner', rotation: 5 })).toBe('l1');
    expect(chooseClip(m, 'Hola.', { voice: 'v-sofia', rotation: 1 })).toBe('p1');
    expect([0, 1, 2, 3].map((n) => chooseClip(m, 'la señora', { rotation: n }))).toEqual(['a', 'b', 'c', 'a']);
    expect(chooseClip(m, ' la señora ')).toBe('a');
  });

  test('speaker voices come from the cast; the learner speaks in v-learner', () => {
    const cast = [{ id: 'lupe', voice: 'v-lupe' }];
    expect(voiceOf(cast, 'lupe')).toBe('v-lupe');
    expect(voiceOf(cast, 'learner')).toBe('v-learner');
    expect(voiceOf(cast, 'narrator')).toBeUndefined();
    expect(voiceOf(cast, undefined)).toBeUndefined();
  });

  test('missing clips and {name} strings never throw', () => {
    expect(chooseClip(m, 'Adiós.')).toBeNull();
    expect(chooseClip(m, 'Me llamo {name}.')).toBeNull();
    expect(audioStatus(m, 'Adiós.')).toBe('missing');
    expect(audioStatus(m, 'Me llamo {name}.')).toBe('unvoiced');
    expect(audioStatus(null, 'Hola.')).toBe('missing');
    expect(audioStatus(m, 'Hola.')).toBe('clip');
  });

  test('clip URLs are relative to the base', () => {
    expect(clipUrl('0a2b', '/learn-spanish/')).toBe('/learn-spanish/audio/0a2b.webm');
  });

  test('the slim manifest keeps voice and length per clip', () => {
    const s = slimManifest(raw);
    const [key, clip] = Object.entries(s.clips)[0] ?? [];
    expect(key).toBeDefined();
    expect(Object.keys(clip ?? {}).sort()).toEqual(['ms', 'voice']);
    expect(slimManifest(s)).toEqual(s);
  });

  test('review counts per item and target drive rotation', () => {
    const r = (item: string, targets: string[]) => stamp({
      type: 'review', item, unit: 'U', targets, cards: [], rating: 3, ms: 1, format: 'recall', skill: 'reading', attempts: 1,
      hinted: false, check: 'exact', rate: 1, captions: true, context: 'lesson',
    }, 1);
    const counts = reviewCounts([r('it.a', ['lx.a']), r('it.a', ['lx.a', 'lx.b']), r('lx.a:text_meaning', ['lx.a'])]);
    expect(counts.get('it.a')).toBe(2);
    expect(counts.get('lx.a')).toBe(3);
    expect(counts.get('lx.b')).toBe(1);
  });

  test('the playback watchdog waits for the clip at its rate, plus the grace period', () => {
    expect(playDeadline(3000, 1, 4000, 20_000)).toBe(7000);
    expect(playDeadline(3000, 0.75, 4000, 20_000)).toBe(8000);
    expect(playDeadline(0, 1, 4000, 20_000)).toBe(20_000);
    expect(playDeadline(undefined, 1, 4000, 20_000)).toBe(20_000);
  });
});
