import { describe, expect, test } from 'vitest';
import { advance, finished, okFlag, resume, start } from '../../src/scene/engine';
import type { Move, PlayScene } from '../../src/scene/types';

const scene: PlayScene = {
  id: 'scn.T.form', session: 1, title_en: 'The form', goal_en: 'Get the address.', start: 'hi',
  beats: [
    { id: 'hi', kind: 'line', speaker: 'mariana', es: 'El formulario.', en: 'The form.', next: 'ask' },
    {
      id: 'ask', kind: 'ask', cue_en: 'Ask for her address.', input: 'type', model_es: '¿Cuál es tu dirección?', targets: ['ch.cual-es-tu-direccion'],
      expect: [
        { patterns: ['cuál es tu dirección'], next: 'address', flag: 'asked_address' },
        { patterns: ['dónde vives'], next: 'near' },
      ],
      unclear: 'what',
    },
    { id: 'what', kind: 'line', speaker: 'mariana', mood: 'puzzled', es: '¿Perdón?', en: 'Sorry?', next: 'ask' },
    { id: 'near', kind: 'line', speaker: 'mariana', es: 'Cerca del centro.', en: 'Near downtown.', next: 'ask' },
    { id: 'address', kind: 'line', speaker: 'mariana', es: 'Número veintidós.', en: 'Number twenty-two.', next: 'write' },
    { id: 'write', kind: 'note', field: 'number', label_en: 'Number', answers: ['veintidós'], targets: ['lx.numero'], next: 'check', miss: 'check' },
    { id: 'check', kind: 'fork', flag: okFlag('number'), yes: 'good', no: 'fix' },
    { id: 'fix', kind: 'line', speaker: 'mariana', mood: 'worried', es: 'No. Veintidós.', en: 'No. Twenty-two.', next: 'write' },
    { id: 'good', kind: 'line', speaker: 'mariana', mood: 'happy', es: '¡Eso es!', en: "That's it!", next: 'end' },
    { id: 'end', kind: 'end' },
  ],
};
const play = (...moves: Move[]) => moves.reduce((s, m) => advance(scene, s, m), start(scene));
const done: Move = { type: 'done' };
const said = (text: string): Move => ({ type: 'said', text });
const wrote = (text: string): Move => ({ type: 'wrote', text });

describe('the scene engine', () => {
  test('what the learner says decides the reply', () => {
    expect(play(done, said('¿Cuál es tu dirección?')).at).toBe('address');
    expect(play(done, said('¿Dónde vives?')).at).toBe('near');
    expect(play(done, said('Hola')).at).toBe('what');
  });

  test('an answer nobody understands comes back to the same question', () => {
    expect(play(done, said('Hola'), done).at).toBe('ask');
  });

  test('a detail is kept as written, and a wrong one leads to its repair', () => {
    const wrong = play(done, said('cuál es tu dirección'), done, wrote(' 32 '));
    expect(wrong.at).toBe('fix');
    expect(wrong.facts).toEqual({ number: '32' });
    const right = [done, wrote('22')].reduce((s, m) => advance(scene, s, m), wrong);
    expect(right.at).toBe('good');
    expect(right.facts).toEqual({ number: '22' });
    expect(right.flags).toEqual(['asked_address', 'ok:number']);
  });

  test('a detail counts in figures or in words', () => {
    for (const text of ['22', 'veintidós', 'veintidos']) {
      expect(play(done, said('cuál es tu dirección'), done, wrote(text)).at, text).toBe('good');
    }
  });

  test('a move that does not fit the beat changes nothing', () => {
    const s = start(scene);
    expect(advance(scene, s, said('Hola'))).toBe(s);
  });

  test('facts and flags of an earlier scene carry over', () => {
    const s = start({ ...scene, start: 'check' }, { facts: { number: '22' }, flags: ['ok:number'] });
    expect(s.at).toBe('good');
    expect(s.facts).toEqual({ number: '22' });
  });

  test('the same state comes back from the logged moves, and a move that no longer fits stops the replay', () => {
    const moves: { beat: string; move: Move }[] = [
      { beat: 'hi', move: done }, { beat: 'ask', move: said('¿Cuál es tu dirección?') }, { beat: 'address', move: done }, { beat: 'write', move: wrote('22') },
    ];
    expect(resume(scene, moves)).toEqual(play(...moves.map((m) => m.move)));
    expect(resume(scene, [moves[0]!, { beat: 'gone', move: done }, moves[1]!]).at).toBe('ask');
  });

  test('the scene ends', () => {
    const s = play(done, said('cuál es tu dirección'), done, wrote('22'), done);
    expect(finished(scene, s)).toBe(true);
  });
});
