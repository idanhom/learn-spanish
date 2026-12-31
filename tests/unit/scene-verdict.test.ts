import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { advance, start } from '../../src/scene/engine';
import { stateFromLog, turnEvent } from '../../src/scene/log';
import type { AskBeat, PlayScene } from '../../src/scene/types';
import { verdict } from '../../src/scene/verdict';
import type { AppEvent } from '../../src/store/events';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const scenes = units.flatMap((u) => u.play?.scenes ?? []);
const asks = scenes.flatMap((s) => s.beats.flatMap((b) => (b.kind === 'ask' ? [{ s, b }] : [])));
const on = (scene: string, beat: string, text: string) => {
  const hit = asks.find(({ s, b }) => s.id === `scn.${scene}` && b.id === beat);
  if (!hit) throw new Error(`no question ${scene} ${beat}`);
  return verdict(hit.s, hit.b, text);
};

describe('what the learner sees about a line they said (S63)', () => {
  test('every good line gets the check, not only one', () => {
    expect(on('L0-U01.sign', 'greet', '¡Hola, señora!')).toEqual({ kind: 'good' });
    expect(on('L0-U01.sign', 'greet', 'Buenas tardes, señora.')).toEqual({ kind: 'good' });
  });

  test('a line that does not fit gets none: it leads back, or the content says so', () => {
    expect(on('L0-U01.names', 'ask-boy', '¿Cómo se llama usted?')).toEqual({ kind: 'none' });
    expect(on('L0-U01.sign', 'agree', 'No, señora Guadalupe.')).toEqual({ kind: 'none' });
    expect(on('L0-U01.window', 'say-good', 'No')).toEqual({ kind: 'none' });
    expect(on('L0-U01.window', 'say-good', 'zzz')).toEqual({ kind: 'none' });
  });

  test('a choice in the story is not judged', () => {
    expect(on('L0-U04.box', 'choose', 'Beto, ¿qué dices tú?')).toEqual({ kind: 'choice' });
    expect(on('L0-U01.window', 'choose', 'Buenas noches, Puebla.')).toEqual({ kind: 'choice' });
  });

  test('a typed answer that was hoped for, or is as complete in other words, gets the check', () => {
    expect(on('L0-U01.sign', 'you-truth', 'si, soy yo')).toEqual({ kind: 'good', spelled: 'Sí, soy yo.' });
    expect(on('L0-U01.sign', 'you-truth', 'Soy yo')).toEqual({ kind: 'good' });
    expect(on('L0-U03.door', 'say-me', 'Soy Anna')).toEqual({ kind: 'good' });
    expect(on('L0-U01.sign', 'say-name', 'Mi nombre es Anna')).toEqual({ kind: 'good' });
    expect(on('L0-U01.bus', 'my-name', 'Me llamo Anna')).toEqual({ kind: 'good' });
    expect(on('L0-U01.names', 'ask-boy-2', 'como te llamas')).toEqual({ kind: 'good', spelled: '¿Cómo te llamas?' });
  });

  test('one word, or Spanish with a slip, is understood, and one way to answer shows', () => {
    expect(on('L0-U01.window', 'say-good', 'sí')).toEqual({ kind: 'understood', way: 'Sí, el cuarto es bueno.' });
    expect(on('L0-U02.kitchen', 'say-lock', 'Yo cierra la puerta')).toEqual({ kind: 'understood', way: 'Yo cierro la puerta.' });
    expect(on('L0-U02.kitchen', 'say-tub', 'La llave de el baño')).toEqual({ kind: 'understood', way: 'La llave del baño.' });
  });

  test('the hoped words inside other Spanish are understood, not confirmed', () => {
    expect(on('L0-U01.names', 'say-hi', 'Hola, usted buena').kind).toBe('understood');
    expect(on('L1-U04.colonia', 'say-shop', 'La tienda es lejos').kind).toBe('understood');
    expect(on('L0-U01.names', 'say-hi', 'Hola, doña Lupe').kind).toBe('good');
    expect(on('L0-U01.knock', 'my-turn', 'Me llamo Anna Maria').kind).toBe('good');
    expect(on('L0-U03.door', 'say-origin', 'Soy de los Estados Unidos').kind).toBe('good');
    expect(on('L0-U04.togo', 'say-pay', 'Pago con 20 pesos').kind).toBe('good');
  });

  test('por and favor are a courtesy only together: a stray por is a word of the answer', () => {
    expect(on('L0-U01.names', 'say-hi', 'Hola, doña Lupe, por favor').kind).toBe('good');
    expect(on('L0-U01.names', 'say-hi', 'Hola por doña Lupe').kind).toBe('understood');
    expect(on('L0-U01.names', 'say-hi', 'Hola, favor doña Lupe').kind).toBe('understood');
    expect(on('L0-U01.names', 'say-hi', 'Por hola, doña Lupe, favor').kind).toBe('understood');
  });

  test('disculpe is a courtesy beside any answer, as perdón is, and hides no slip', () => {
    expect(on('L1-U04.colonia', 'say-shop', 'Disculpe, la tienda está cerca de su casa').kind).toBe('good');
    expect(on('L1-U04.colonia', 'say-shop', 'La tienda está cerca de su casa, disculpa').kind).toBe('good');
    expect(on('L1-U04.colonia', 'say-shop', 'Disculpe, la tienda está cerca su casa').kind).toBe('understood');
  });

  test('a small word dropped from the model answer is a slip: understood, never the check (S90)', () => {
    expect(on('L1-U04.colonia', 'say-shop', 'La tienda está cerca su casa').kind).toBe('understood');
    expect(on('L1-U04.kitchen', 'say-church', 'Está cerca la iglesia').kind).toBe('understood');
    expect(on('L1-U04.kitchen', 'offer', 'Si quieres, busco tu abuela').kind).toBe('understood');
    expect(on('L1-U04.kitchen', 'say-why', 'Porque un lugar tranquilo').kind).toBe('understood');
    expect(on('L1-U04.colonia', 'say-shop', 'La tienda está cerca casa').kind).toBe('understood');
    // An article alone is no slip here: both are good Spanish.
    expect(on('L1-U04.colonia', 'say-shop', 'La tienda está cerca de casa').kind).toBe('good');
    // Moved, not dropped.
    expect(on('L1-U02.offer', 'say-beto', 'Dice Beto que trabaja aquí').kind).toBe('good');
    // The short answer that starts or ends inside the model drops nothing between its words.
    expect(on('L1-U04.kitchen', 'say-church', 'Cerca de la iglesia').kind).toBe('good');
    expect(on('L1-U04.kitchen', 'say-why', 'Es un lugar tranquilo').kind).toBe('good');
  });

  test('mí and ti without their preposition are a slip: understood, never the check (S90)', () => {
    const ask = (model_es: string, patterns: string[]) => ({ id: 'q', kind: 'ask', cue_en: 'Say it.', input: 'type', model_es, targets: [], unclear: 'no', expect: [{ patterns, next: 'ok' }] }) as AskBeat;
    const line = (id: string, next: string) => ({ id, kind: 'line', speaker: 'beto', es: 'Bueno.', en: 'Good.', next });
    const seen = (b: AskBeat, text: string) => verdict({ id: 'scn.T', beats: [b, line('ok', 'end'), line('no', 'q')] } as unknown as PlayScene, b, text).kind;
    const also = ask('A mí también me gusta.', ['también me gusta', 'a mí también', 'también']);
    expect(seen(also, 'Mí también me gusta')).toBe('understood');
    expect(seen(also, 'Mí también')).toBe('understood');
    expect(seen(also, 'A mí también me gusta')).toBe('good');
    expect(seen(ask('¿Y a ti?', ['y a ti', 'ti']), '¿Y ti?')).toBe('understood');
    expect(seen(ask('¿Y a ti?', ['y a ti', 'ti']), '¿A ti?')).toBe('good');
    expect(seen(ask('Es para mí.', ['para mí']), 'Es para mí')).toBe('good');
    // The possessive has the same letters once accents are left out.
    expect(seen(ask('Es mi hermana.', ['mi hermana']), 'Es mi hermana')).toBe('good');
  });

  test('half an answer that is asked about again never shows the rest', () => {
    expect(on('L1-U04.your-turn', 'r4', 'una iglesia')).toEqual({ kind: 'understood' });
    expect(on('L0-U01.names', 'tell-f', 'Me llamo Anna')).toEqual({ kind: 'understood' });
  });
});

describe('over every scene', () => {
  test('the model answer of every typed question gets the check', () => {
    const lost = asks.filter(({ s, b }) => b.input === 'type' && verdict(s, b, b.model_es).kind !== 'good').map(({ s, b }) => `${s.id} ${b.id}: ${b.model_es}`);
    expect(lost).toEqual([]);
  });

  test('every question to tap has a line that gets the check, or is a choice', () => {
    const none = asks.filter(({ s, b }) => b.options && !b.options.some((o) => ['good', 'choice'].includes(verdict(s, b, o).kind)));
    expect(none.map(({ s, b }) => `${s.id} ${b.id}`)).toEqual([]);
  });
});

test('the line stays for the reply only, and comes back after a reload', () => {
  const s = scenes.find((x) => x.id === 'scn.L0-U01.sign') as PlayScene;
  let at = start(s);
  for (let n = 0; n < 20 && at.at !== 'greet'; n++) at = advance(s, at, { type: 'done' });
  const b = s.beats.find((x) => x.id === 'greet') as AskBeat;
  const said = advance(s, at, { type: 'said', text: '¡Hola, señora!' });
  expect(said.said).toEqual({ beat: b.id, text: '¡Hola, señora!' });
  expect(advance(s, said, { type: 'done' }).said).toBeUndefined();
  const log = [turnEvent(s, 'greet', { type: 'said', text: '¡Hola, señora!' }, true)] as unknown as AppEvent[];
  expect(stateFromLog(s, log).said).toEqual(said.said);
});
