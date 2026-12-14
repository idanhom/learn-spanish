/**
 * Short strings are heard inside a phrase (S34, extended by S37): the engine resolves a text through the phrase
 * table before it picks a clip, and falls back to the text's own clip while the phrase has none. The table is
 * content: every phrase must hold its text, so the clip still matches the answer.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { audioStatus, chooseClip, heardIn, slimManifest, usesCarrier, type AudioManifest } from '../../src/audio/manifest';
import { audioKey } from '../../src/audio/keys';
import { carrierOf, holdsText, phraseTable } from '../../src/audio/phrases';
import type { Unit } from '../../src/content/types';

const DASHES = new RegExp(`[${String.fromCharCode(0x2013)}${String.fromCharCode(0x2014)}]`);

const m: AudioManifest = {
  texts: {
    uno: ['c-uno-a'],
    'Uno, dos, tres.': ['c-phrase-a', 'c-phrase-b'],
    ola: ['c-ola'],
    'La palabra es ola.': ['c-carrier'],
    casa: ['c-casa'],
  },
  clips: {
    'c-uno-a': { voice: 'v-learner', ms: 400 }, 'c-phrase-a': { voice: 'v-lupe', ms: 900 }, 'c-phrase-b': { voice: 'v-learner', ms: 900 },
    'c-ola': { voice: 'v-beto', ms: 300 }, 'c-carrier': { voice: 'v-beto', ms: 1100 }, 'c-casa': { voice: 'v-lupe', ms: 500 },
  },
  phrases: { uno: 'Uno, dos, tres.', ola: 'La palabra es ola.', casa: 'la casa', dos: 'el cuarto dos' },
  carrier: 'La palabra es {}.',
};

describe('clip choice through the phrase table', () => {
  test('a text with a voiced phrase plays the phrase, in the asked voice when it exists', () => {
    expect(chooseClip(m, 'uno')).toBe('c-phrase-a');
    expect(chooseClip(m, 'uno', { voice: 'v-learner' })).toBe('c-phrase-b');
    expect(chooseClip(m, 'uno', { rotation: 1 })).toBe('c-phrase-b');
    expect(chooseClip(m, 'ola')).toBe('c-carrier');
  });

  test('while a phrase has no clip, the text keeps its own clip', () => {
    expect(chooseClip(m, 'casa')).toBe('c-casa');
    expect(audioStatus(m, 'casa')).toBe('clip');
    // No clip for the text or its phrase: missing, as before.
    expect(chooseClip(m, 'dos')).toBeNull();
    expect(audioStatus(m, 'dos')).toBe('missing');
    // A text with a phrase clip and no clip of its own is voiced.
    const only: AudioManifest = { texts: { 'el cuarto dos': ['k'] }, clips: { k: { voice: 'v-lupe', ms: 800 } }, phrases: { dos: 'el cuarto dos' } };
    expect(chooseClip(only, 'dos')).toBe('k');
    expect(audioStatus(only, 'dos')).toBe('clip');
  });

  test('without a table nothing changes', () => {
    const plain: AudioManifest = { texts: m.texts, clips: m.clips };
    expect(chooseClip(plain, 'uno')).toBe('c-uno-a');
    expect(heardIn(plain, 'uno')).toBeUndefined();
  });

  test('"Heard in" names the phrase that plays, but not the drill carrier or a missing phrase', () => {
    expect(heardIn(m, 'uno')).toBe('Uno, dos, tres.');
    expect(heardIn(m, 'ola')).toBeUndefined();
    expect(heardIn(m, 'casa')).toBeUndefined();
    expect(heardIn(m, 'Uno, dos, tres.')).toBeUndefined();
  });

  test('a drill says so only when its word really plays inside the carrier', () => {
    expect(usesCarrier(m, 'ola')).toBe(true);
    expect(usesCarrier(m, 'uno')).toBe(false);
    expect(usesCarrier(m, 'casa')).toBe(false);
    expect(usesCarrier({ ...m, phrases: { jola: 'La palabra es jola.' } }, 'jola')).toBe(false);
    expect(usesCarrier(null, 'ola')).toBe(false);
  });

  test('the slim manifest keeps the table', () => {
    const s = slimManifest({ texts: m.texts, clips: m.clips }, { carrier: 'La palabra es {}.', phrases: { uno: 'Uno, dos, tres.' } });
    expect(s.phrases).toEqual({ uno: 'Uno, dos, tres.' });
    expect(s.carrier).toBe('La palabra es {}.');
    expect(slimManifest({ texts: {}, clips: {} }).phrases).toBeUndefined();
  });
});

describe('the phrase table as content', () => {
  test('holdsText: the phrase holds the text as an unbroken run of its words', () => {
    expect(holdsText('Uno, dos, tres.', 'uno')).toBe(true);
    expect(holdsText('Doña Lupe, ¡hola!', 'hola')).toBe(true);
    expect(holdsText('La palabra es ola.', 'ola')).toBe(true);
    expect(holdsText('el cuarto dos', 'dos')).toBe(true);
    expect(holdsText('Mucho gusto, señora.', 'Mucho gusto')).toBe(true);
    // Another word, a part of a word, or the words apart do not count; an accent is part of the word.
    expect(holdsText('La palabra es hola.', 'ola')).toBe(false);
    expect(holdsText('Mucho, mucho gusto', 'gusto mucho')).toBe(false);
    expect(holdsText('el papá', 'papa')).toBe(false);
    expect(carrierOf('La palabra es {}.', 'ola')).toBe('La palabra es ola.');
  });

  test('every entry of content/audio-phrases.json holds its text, is short and has no dash', () => {
    if (!existsSync('content/audio-phrases.json')) return;
    const t = phraseTable(JSON.parse(readFileSync('content/audio-phrases.json', 'utf8')));
    expect(t.carrier === undefined || t.carrier.split('{}').length === 2).toBe(true);
    const entries = Object.entries(t.phrases);
    expect(entries.length).toBeGreaterThan(0);
    for (const [text, phrase] of entries) {
      expect(holdsText(phrase, text), `${text} in ${phrase}`).toBe(true);
      expect(phrase, text).not.toBe(text);
      expect(phrase.split(/\s+/).length, phrase).toBeLessThanOrEqual(6);
      expect(DASHES.test(phrase) || /[{}]/.test(phrase), phrase).toBe(false);
    }
  });

  test('no entry is a line someone says: a caption must equal what is heard', () => {
    if (!existsSync('content/audio-phrases.json')) return;
    const t = phraseTable(JSON.parse(readFileSync('content/audio-phrases.json', 'utf8')));
    const lines = new Set<string>();
    const add = (s: string | undefined) => {
      if (s) lines.add(audioKey(s));
    };
    for (const f of readdirSync('content/units')) {
      const u = JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit;
      for (const sc of u.episode.scenes) for (const ln of sc.lines) add(ln.es);
      for (const o of u.episode.branch?.options ?? []) {
        add(o.label_es);
        for (const ln of o.lines) add(ln.es);
      }
      for (const d of u.dialogues) for (const n of d.nodes) {
        add(n.es);
        add(n.model_es);
        for (const s of n.support?.scripted ?? []) add(s);
      }
      const items = [...u.activities.flatMap((a) => a.items ?? []), ...u.check.items, ...u.check.free_response, ...u.episode.questions];
      for (const it of items) {
        if (it.type === 'speak') add(it.model_es);
        if (it.type === 'structured_input' || it.type === 'mystery') add(it.stimulus_es);
        if (it.type === 'dictation' || it.type === 'decode') add(it.text_es);
      }
    }
    expect(lines.size).toBeGreaterThan(500);
    for (const key of Object.keys(t.phrases)) expect(lines.has(key), key).toBe(false);
  });
});
