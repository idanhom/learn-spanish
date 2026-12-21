/**
 * Per-option audio (Spanish review 2026-12-14): options that differ only by a written accent or a capital (Si and
 * Sí, Que and Qué, Cuando and Cuándo) sound the same when each is said on its own, so a play button on each would
 * suggest a difference the ear cannot find. Such an item is about the written form: its options get no clip, and
 * the completed sentence plays after the answer.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { ChoiceItem, Item, SoundMatchItem, Unit } from '../../src/content/types';
import { itemStrings } from '../../src/audio/keys';
import { audioStatus, slimManifest } from '../../src/audio/manifest';
import { answerAudio, choicePromptAudio, hasInvented, lexemeAudio, modelAudio, optionAudio, sameCitedSound } from '../../src/exercises/texts';
import { formAnswers } from '../../src/planner/intro';

const choice = (o: Partial<ChoiceItem>): ChoiceItem => ({ id: 'it.T.c', type: 'choice', skill: 'reading', explain_en: 'x', options: [], answer: 0, targets: [], options_lang: 'es', ...o });

test('options that differ only by an accent or a capital get no clip of their own', () => {
  const tilde = choice({ prompt_es: '___ quieres, escribo mi número aquí.', options: ['Si', 'Sí'] });
  expect(optionAudio(tilde, 0)).toBeUndefined();
  expect(optionAudio(tilde, 1)).toBeUndefined();
  // The sentence with the right word still plays after the answer.
  expect(choicePromptAudio(tilde)).toBe('Si quieres, escribo mi número aquí.');
  expect(modelAudio(tilde)).toBe('Si quieres, escribo mi número aquí.');
  // One such pair among three options silences the pair, not the third option.
  const mixed = choice({ options: ['Qué', 'Que', 'Cuándo'] });
  expect([0, 1, 2].map((i) => optionAudio(mixed, i))).toEqual([undefined, undefined, 'Cuándo']);
  // A pair whose accent moves the stress does sound different, and keeps its clips: papa and papá, hablo and habló.
  const stress = choice({ options: ['papa', 'papá', 'pasa'] });
  expect([0, 1, 2].map((i) => optionAudio(stress, i))).toEqual(['papa', 'papá', 'pasa']);
  expect([0, 1].map((i) => optionAudio(choice({ options: ['hablo', 'habló'] }), i))).toEqual(['hablo', 'habló']);
  expect([0, 1].map((i) => optionAudio(choice({ options: ['esta', 'está'] }), i))).toEqual(['esta', 'está']);
  const words = choice({ options: ['llave', 'cocina'] });
  expect([0, 1].map((i) => optionAudio(words, i))).toEqual(['llave', 'cocina']);
});

test('sameCitedSound: same letters and the stress on the same syllable', () => {
  for (const [a, b] of [['si', 'sí'], ['Que', 'Qué'], ['cuando', 'Cuándo'], ['te', 'té'], ['el', 'él'], ['como', 'cómo'], ['donde', 'dónde'], ['quien', 'quién'], ['solo', 'sólo']]) {
    expect(sameCitedSound(a as string, b as string), `${a} ${b}`).toBe(true);
  }
  for (const [a, b] of [['papa', 'papá'], ['hablo', 'habló'], ['esta', 'está'], ['paso', 'pasó'], ['termino', 'terminó'], ['término', 'termino'], ['llave', 'cocina'], ['si', 'no']]) {
    expect(sameCitedSound(a as string, b as string), `${a} ${b}`).toBe(false);
  }
});

test('in the course, the six tilde-only items are the only ones affected', () => {
  const hit: string[] = [];
  for (const f of readdirSync('content/units')) {
    const u = JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit;
    const items: Item[] = [...u.activities.flatMap((a) => a.items ?? []), ...u.episode.questions, ...u.check.items];
    for (const it of items) {
      if (it.type === 'choice' && it.options_lang === 'es' && it.options.some((_, i) => optionAudio(it, i) === undefined && !(it.error_options ?? []).includes(i))) hit.push(it.id);
    }
  }
  // The reviewer named e17, qc2 and qc4; qc1, qc3 and L1-U05's té against te are the same case in lower case.
  expect(hit.sort()).toEqual(['it.L1-U04.e17', 'it.L1-U04.qc1', 'it.L1-U04.qc2', 'it.L1-U04.qc3', 'it.L1-U04.qc4', 'it.L1-U05.ev10']);
});

test('a sound item holds invented words when it is marked pseudo or names invented options (pseudo_options)', () => {
  const sm: SoundMatchItem = { id: 'it.T.sm', type: 'sound_match', written_es: 'hola', options_es: ['jola', 'ola'], answer: 1 };
  expect(hasInvented(sm)).toBe(false);
  expect(hasInvented({ ...sm, pseudo: true })).toBe(true);
  // The written word is real, one option is not: the carrier note still says that an invented word stays invented.
  expect(hasInvented({ ...sm, pseudo_options: [0] })).toBe(true);
  expect(hasInvented({ ...sm, pseudo_options: [] })).toBe(false);
  // The audio keys give an invented option the pseudo role, as the skill's spanish_strings does.
  const roles = itemStrings('T', 'activity', { ...sm, pseudo_options: [0] }).filter((s) => s.loc.endsWith(' option')).map((s) => s.role);
  expect(roles).toEqual(['pseudo', 'listen']);
});

test('a right typed answer always has a clip, and a short word plays as on its card, never alone', () => {
  expect(answerAudio('hola', 'hola', 'Doña Lupe, ¡hola!', ['hola'])).toBe('Doña Lupe, ¡hola!');
  expect(answerAudio('Él es Beto.', 'Es Beto.', 'Es Beto.', ['Es Beto.', 'Él es Beto.'])).toBe('Él es Beto.');
  expect(answerAudio('soy', 'Yo soy Sam.', 'Yo soy Sam.', ['soy'])).toBe('Yo soy Sam.');
  const read = (f: string): unknown => JSON.parse(readFileSync(f, 'utf8'));
  const m = slimManifest(read('content/audio-manifest.json'), read('content/audio-phrases.json'));
  const wrong: string[] = [];
  let checked = 0;
  for (const f of readdirSync('content/units')) {
    const u = read(`content/units/${f}`) as Unit;
    for (const lx of u.lexicon) {
      const accepted = formAnswers(lx);
      for (const a of accepted) {
        const heard = answerAudio(a, accepted[0] ?? lx.es, lexemeAudio(lx), accepted);
        checked += 1;
        if (audioStatus(m, heard) !== 'clip' || heard !== lexemeAudio(lx)) wrong.push(`${lx.id}: ${heard}`);
      }
    }
    for (const it of [...u.activities.flatMap((a) => a.items ?? []), ...u.check.items, ...u.episode.questions]) {
      if (it.type !== 'produce' || it.free === true) continue;
      const model = it.answers[0] ?? '';
      for (const a of it.answers) {
        checked += 1;
        if (audioStatus(m, answerAudio(a, model, model, it.answers)) !== 'clip') wrong.push(`${it.id}: ${a}`);
      }
    }
  }
  expect(checked).toBeGreaterThan(500);
  expect(wrong).toEqual([]);
});
