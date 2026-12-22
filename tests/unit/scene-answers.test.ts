import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { advance, start } from '../../src/scene/engine';

/**
 * Answers a reviewer found refused, misread or caught in a loop (2026-12-22), each with the beat it must lead to.
 * [session, beat, answer, reply, flags]
 */
const cases: [number, string, string, string, string[]?][] = [
  [1, 'say-number', 'Calle de las Flores', 'number-street'],
  [1, 'say-home', 'Vives en una colonia muy bonita', 'say-home-2'],
  [1, 'say-home', 'Vives lejos del centro', 'say-home-no'],
  [2, 'say-near', 'En un departamento, cerca del centro', 'dep-ok'],
  [2, 'say-near', 'Vive en la Calle de las Flores, número 22', 'near-street'],
  [2, 'say-dep', 'No', 'dep-not'],
  [2, 'ask-with', '¿Vives con tu familia?', 'with'],
  [2, 'ask-num', 'No', 'num-q'],
  [2, 'ask-num', 'Sí', 'num-tell'],
  [2, 'story-1', 'Leo un libro', 'story-1me'],
  [2, 'story-2', 'Aprendo inglés', 'story-2me'],
  [2, 'story-4', 'Nadie vive solo', 'story-4no'],
  [2, 'story-4', 'Tu abuelo', 'bye'],
  [3, 'ask-lives', '¿Dónde vives?', 'lives-tu'],
  [3, 'ask-with', '¿Con quién vives?', 'with-tu'],
  [3, 'ask-with', '¿Vive usted sola?', 'with'],
  [3, 'say-home', 'No, está a cinco minutos', 'home-ok'],
  [3, 'say-runs', 'Porque no tiene tiempo', 'runs-time'],
  [3, 'say-runs', 'Sí', 'runs-ok'],
  [3, 'ask-when', '¿Por qué corres?', 'when-why'],
  [4, 'me-with', 'No vivo con nadie', 'with-alone'],
  [4, 'me-home', 'No vivo en una casa', 'me-not'],
  [4, 'me-home', 'Vivo en un departamento', 'me-dep'],
  [4, 'why', 'Creo que la cocina es muy vieja', 'why-old'],
  [4, 'why', 'Creo que es un lugar muy tranquilo', 'why-quiet'],
  [4, 'why', 'Creo que no es vieja', 'any-l', ['side:lupe']],
  [4, 'why', 'Creo que es un lugar bonito', 'why-pretty', ['side:lupe']],
  [4, 'why-talk', 'Porque no hablan', 'talk-any'],
  [4, 'why-talk', 'Creo que son una familia', 'talk-ok'],
  [4, 'say-church', 'Sí', 'church-ok'],
  [5, 'hub-where', '¿Cuál es tu número de casa?', 'a-addr'],
  [5, 'hub-where', '¿Qué hay en tu calle?', 'a-street'],
  [5, 'r0', 'En la Calle Cinco, número 81', 'q1b'],
  [5, 'r4', 'Una iglesia', 'r4-i'],
  [5, 'r4-uni', 'Una universidad', 'q2'],
  [5, 'r4', 'Una universidad', 'r4-u'],
  [5, 'r4-church', 'Otra iglesia', 'q2'],
  [5, 'r1', 'No, un apartamento', 'q3'],
];

const unit = JSON.parse(readFileSync('content/units/L1-U04.json', 'utf8')) as Unit;

test.each(cases)('scene %i, %s: "%s" leads to %s', (session, beat, answer, reply, flags = []) => {
  const scene = unit.play?.scenes.find((s) => s.session === session);
  if (!scene) throw new Error(`no scene ${session}`);
  expect(advance(scene, { ...start(scene), at: beat, flags }, { type: 'said', text: answer }).at).toBe(reply);
});
