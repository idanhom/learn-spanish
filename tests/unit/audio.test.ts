import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { audioKey, itemStrings, requiredVoice, voicedStrings, voicedUses } from '../../src/audio/keys';
import { carrierOf, isCited, phraseTable, voicedText } from '../../src/audio/phrases';
import { audioStatus, chooseClip, clipUrl, hasSlot, playDeadline, playedClip, reviewCounts, saysDefaultName, slimManifest, voiceOf, type AudioManifest } from '../../src/audio/manifest';
import { content, course } from '../../src/content';
import { tokens } from '../../src/content/text';
import { lexemeAudio } from '../../src/exercises/texts';
import type { ChoiceItem, ClozeItem, Unit } from '../../src/content/types';
import { stamp } from './helpers/logs';
import { fixtureUnit } from './helpers/planner';

const raw = JSON.parse(readFileSync('content/audio-manifest.json', 'utf8')) as unknown;
const table = phraseTable(JSON.parse(readFileSync('content/audio-phrases.json', 'utf8')));

describe('audio keys mirror voiced_strings', () => {
  let units: Unit[];
  beforeAll(async () => {
    units = [...(await content.loadAll()).values()];
  });

  test('the voiced strings of the real units are exactly the manifest texts', () => {
    const m = slimManifest(raw);
    // The generator's plan (gen_audio.py `plan`, audio.md "the phrase table"): a text of the phrase table is voiced
    // as its phrase, a cited word in the carrier (S47), and the bare text is then not voiced.
    const withCarrier = carrierOf(table.carrier ?? '', 'hola') in m.texts;
    // The table's own record of the carrier state must agree with the clips that exist (feedback 160).
    const recorded = (JSON.parse(readFileSync('content/audio-phrases.json', 'utf8')) as { carrier_voiced?: boolean }).carrier_voiced === true;
    expect(recorded).toBe(withCarrier);
    const plan = { table, withCarrier };
    const keys = new Set(units.flatMap((u) => voicedStrings(u, plan).map((s) => s.text)));
    expect(units.length).toBe(15);
    expect([...keys].filter((k) => !(k in m.texts))).toEqual([]);
    expect(Object.keys(m.texts).filter((k) => !keys.has(k))).toEqual([]);
    // Per use (the skill's "The clip key", feedback 143): every use of a voiced string counts, and a line someone
    // says has a clip in that speaker's voice. One clip per text was the old rule; it let a line play in another
    // voice whenever its text was first used as an example or a decode item.
    const uses = units.flatMap((u) => voicedUses(u, course.cast, plan));
    expect(new Set(uses.map((x) => x.text))).toEqual(keys);
    const missing = uses.filter((x) => x.voice !== undefined && !(m.texts[x.text] ?? []).some((k) => m.clips[k]?.voice === x.voice));
    expect(missing.map((x) => `${x.loc}: ${x.text} [${x.voice}]`)).toEqual([]);
  });

  test('a text of the phrase table is voiced as its phrase; a carrier entry keeps its bare text until carrier audio exists', () => {
    const t = phraseTable({ carrier: 'La palabra es {}.', phrases: { uno: 'Uno, dos, tres.', ola: 'La palabra es ola.' } });
    expect(voicedText(t, 'uno')).toBe('Uno, dos, tres.');
    expect(voicedText(t, ' uno ')).toBe('Uno, dos, tres.');
    expect(voicedText(t, 'ola')).toBe('ola');
    expect(voicedText(t, 'ola', true)).toBe('La palabra es ola.');
    // S47: a word needs no entry. An utterance and a longer text are voiced as they are.
    expect(voicedText(t, 'casa')).toBe('casa');
    expect(voicedText(t, 'casa', true)).toBe('La palabra es casa.');
    expect(voicedText(t, '¡Adiós!', true)).toBe('¡Adiós!');
    expect(voicedText(t, 'la casa', true)).toBe('la casa');
    expect(voicedText(undefined, 'uno')).toBe('uno');
    // In the mirror: the bare text is not listed, the phrase is, once, and the use keeps the voice it would get.
    const word = fixtureUnit.lexicon.find((l) => l.kind === 'word' && !l.audio_es && !l.article);
    if (!word) throw new Error('fixture needs a bare word');
    const plan = { table: phraseTable({ carrier: 'La palabra es {}.', phrases: { [word.es]: `Sí, ${word.es}, señora.` } }) };
    expect(voicedStrings(fixtureUnit).some((s) => s.text === word.es)).toBe(true);
    const planned = voicedStrings(fixtureUnit, plan).map((s) => s.text);
    expect(planned).not.toContain(word.es);
    expect(planned.filter((x) => x === `Sí, ${word.es}, señora.`)).toHaveLength(1);
    expect(voicedUses(fixtureUnit, course.cast, plan).some((x) => x.text === word.es)).toBe(false);
  });

  test('nothing a learner meets is silent, and no word is ever heard alone', () => {
    const m = slimManifest(raw, table);
    // What the renderers ask for is the bare text; the engine resolves it through the table (chooseClip).
    const uses = units.flatMap((u) => voicedUses(u, course.cast));
    const silent = uses.filter((x) => audioStatus(m, x.text) !== 'clip' || chooseClip(m, x.text, x.voice ? { voice: x.voice } : {}) === null);
    expect(silent.map((x) => `${x.loc}: ${x.text}`)).toEqual([]);
    const cited = [...new Set(uses.map((x) => x.text))].filter((x) => isCited(x) || table.phrases[x]);
    expect(cited.length).toBeGreaterThan(400);
    expect(cited).toEqual(expect.arrayContaining(['hola', 'ser', 'yo', 'diez', 'la calle']));
    for (const text of cited) {
      expect(m.texts[text], text).toBeUndefined();
      expect(m.texts[carrierOf(table.carrier ?? '', text)], text).toContain(chooseClip(m, text));
    }
  });

  test('a word with an audio phrase has two clips: the word itself, then its use, in English too (S47)', () => {
    for (const u of units) {
      const voiced = new Set(voicedUses(u, course.cast).map((x) => x.text));
      for (const lx of u.lexicon) {
        if (!lx.audio_es) continue;
        expect(lx.audio_en, lx.id).toBeTruthy();
        expect(voiced.has(audioKey(lx.audio_es)), lx.id).toBe(true);
        if (lx.kind === 'word') expect(voiced.has(audioKey(lexemeAudio(lx))), lx.id).toBe(true);
        const holds = ` ${tokens(lx.audio_es).join(' ')} `.includes(` ${tokens(lx.es).join(' ')} `);
        if (lx.kind === 'word') expect(holds || Boolean(lx.audio_note_en), `${lx.id}: ${lx.audio_es}`).toBe(true);
      }
    }
  });

  test('voicedUses: every use counts, and only a line someone says asks for a voice', () => {
    const cast = [{ id: 'lupe', voice: 'v-lupe' }, { id: 'beto', voice: 'v-beto' }];
    const uses = voicedUses(fixtureUnit, course.cast);
    // More uses than texts: a text used twice is two uses (the old list kept the first one only).
    expect(uses.length).toBeGreaterThan(voicedStrings(fixtureUnit).length);
    const ep = fixtureUnit.episode.scenes.flatMap((s) => s.lines);
    const castLine = ep.find((l) => l.speaker !== 'learner' && course.cast.some((c) => c.id === l.speaker));
    const own = ep.find((l) => l.speaker === 'learner');
    if (!castLine || !own) throw new Error('fixture needs a cast line and a learner line');
    const want = course.cast.find((c) => c.id === castLine.speaker)?.voice;
    expect(uses.some((x) => x.text === audioKey(castLine.es) && x.voice === want)).toBe(true);
    expect(uses.some((x) => x.text === audioKey(own.es) && x.voice === 'v-learner')).toBe(true);
    // A dialogue: the partner's line in the partner's voice, the learner's model and scripted lines in v-learner.
    const d = fixtureUnit.dialogues[0];
    const partner = d?.nodes.find((n) => n.es && n.speaker);
    const turn = d?.nodes.find((n) => n.learner && n.model_es && !n.model_es.includes('{'));
    if (!partner?.es || !turn?.model_es) throw new Error('fixture needs a dialogue');
    expect(uses.some((x) => x.text === audioKey(partner.es as string) && x.voice === course.cast.find((c) => c.id === partner.speaker)?.voice)).toBe(true);
    expect(uses.some((x) => x.text === audioKey(turn.model_es as string) && x.voice === 'v-learner')).toBe(true);
    // Everything else takes any clip: lexemes, examples, items, branch labels.
    expect(uses.filter((x) => x.loc.includes(' lexicon ') || x.loc.includes(' item ')).every((x) => x.voice === undefined)).toBe(true);
    expect(requiredVoice({ speaker: 'beto' }, cast)).toBe('v-beto');
    expect(requiredVoice({ speaker: 'learner' }, cast)).toBe('v-learner');
    expect(requiredVoice({ speaker: 'narrator' }, cast)).toBeUndefined();
    expect(requiredVoice({}, cast)).toBeUndefined();
  });

  test('keys are NFC and trimmed; a {name} string is voiced with Sam; patterns, cued keywords and error options are never voiced', () => {
    expect(audioKey(' Café ')).toBe('Café');
    const keys = voicedStrings(fixtureUnit).map((s) => s.text);
    expect(keys.some((k) => k.includes('{'))).toBe(false);
    // Open item 18a: the model introduction of the pack of L1-U05 is voiced, with the default name in it.
    const u05 = units.find((u) => u.id === 'L1-U05') as Unit;
    const intro = voicedStrings(u05).find((s) => s.loc.endsWith(' prep self_intro'));
    expect(intro?.text.startsWith('Hola, me llamo Sam. Mucho gusto.')).toBe(true);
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
    // A noun without an audio phrase: a word with one (S34) is voiced in its phrase, not as article and noun.
    const noun = fixtureUnit.lexicon.find((l) => l.kind === 'word' && l.article && !l.audio_es);
    const unit = { ...fixtureUnit, lexicon: [{ ...noun, id: 'lx.vecino', es: 'vecino', article: 'el', feminine: 'vecina' }] } as Unit;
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

  test('missing clips and strings with a slot never throw', () => {
    expect(chooseClip(m, 'Adiós.')).toBeNull();
    expect(chooseClip(m, 'Me llamo {name}.')).toBeNull();
    expect(chooseClip(m, 'Quiero {a}.')).toBeNull();
    expect(audioStatus(m, 'Adiós.')).toBe('missing');
    expect(audioStatus(m, 'Quiero {a}.')).toBe('unvoiced');
    expect(audioStatus(null, 'Hola.')).toBe('missing');
    expect(audioStatus(m, 'Hola.')).toBe('clip');
  });

  // Open item 18a: a line with the learner's name is voiced once, with the default name, and plays for every learner.
  describe('a line with the learner\'s name', () => {
    const named: AudioManifest = { texts: { ...m.texts, 'Hola, me llamo Sam.': ['s1'], 'Hasta mañana, Ana.': ['x1'] }, clips: { ...m.clips, s1: { voice: 'v-learner', ms: 1 }, x1: { voice: 'v-lupe', ms: 1 } } };

    test('only a slot other than the name keeps a line unvoiced', () => {
      expect(hasSlot('Hola, me llamo {name}.')).toBe(false);
      expect(hasSlot('Quiero {a}.')).toBe(true);
      expect(hasSlot('{name}, quiero {a}.')).toBe(true);
    });

    test('the line as written plays the clip that says Sam', () => {
      expect(audioStatus(named, 'Hola, me llamo {name}.')).toBe('clip');
      expect(chooseClip(named, 'Hola, me llamo {name}.')).toBe('s1');
      expect(audioStatus(named, 'Soy {name}.')).toBe('missing');
    });

    test('with the name filled in, a learner called Sam hears the clip and nothing is noted', () => {
      expect(chooseClip({ ...named, name: 'Sam' }, 'Hola, me llamo Sam.')).toBe('s1');
      expect(saysDefaultName({ ...named, name: 'Sam' }, 'Hola, me llamo Sam.')).toBe(false);
      expect(saysDefaultName(named, 'Hola, me llamo {name}.')).toBe(false);
    });

    test('a learner with another name hears the same clip, and the screen can say that the voice says Sam', () => {
      const mine = { ...named, name: 'Óscar' };
      expect(chooseClip(mine, 'Hola, me llamo Óscar.')).toBe('s1');
      expect(audioStatus(mine, 'Hola, me llamo Óscar.')).toBe('clip');
      expect(saysDefaultName(mine, 'Hola, me llamo Óscar.')).toBe(true);
      expect(saysDefaultName(mine, 'Hola, me llamo {name}.')).toBe(true);
      // A line that has its own clip is never rerouted, and a name inside another word is left alone.
      expect(saysDefaultName(mine, 'Hola.')).toBe(false);
      const ana = { ...named, name: 'Ana' };
      expect(chooseClip(ana, 'Hasta mañana, Ana.')).toBe('x1');
      expect(saysDefaultName(ana, 'Hasta mañana, Ana.')).toBe(false);
      expect(chooseClip(ana, 'Hola, me llamo Ana.')).toBe('s1');
      expect(chooseClip({ ...named, name: 'ñana' }, 'Hasta mañana.')).toBeNull();
    });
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

test('playedClip says whether the speaker voice that was asked for is the one that played (debug hook)', () => {
  const m: AudioManifest = { texts: { 'Hola.': ['a', 'b'] }, clips: { a: { voice: 'v-tomas', ms: 1 }, b: { voice: 'v-lupe', ms: 1 } } };
  // The speaker's clip exists: it plays, and the record says so.
  const own = chooseClip(m, 'Hola.', { voice: 'v-lupe' }) as string;
  expect(playedClip(m, 'Hola.', own, 'v-lupe')).toEqual({ text: 'Hola.', key: 'b', voice: 'v-lupe', wanted: 'v-lupe', own: true });
  // No clip in the speaker's voice yet: another clip of the same text plays (never silence), and the record shows it.
  const other = chooseClip(m, 'Hola.', { voice: 'v-beto' }) as string;
  expect(other).not.toBeNull();
  expect(playedClip(m, 'Hola.', other, 'v-beto')).toMatchObject({ voice: 'v-tomas', wanted: 'v-beto', own: false });
  expect(playedClip(m, ' Hola. ', 'a', undefined)).toEqual({ text: 'Hola.', key: 'a', voice: 'v-tomas', own: true });
});
