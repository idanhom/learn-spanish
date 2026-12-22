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

/** The same for L0-U01. Anna: a learner who is not called Sam. */
const first: typeof cases = [
  [1, 'you-truth', 'Yo soy', 'you-yes'],
  [1, 'you-truth', 'No soy yo', 'you-no'],
  [1, 'say-name', 'Mi nombre es Anna', 'glad'],
  [2, 'tell-f', 'Me llamo Anna. ¿Cómo se llama?', 'f-name'],
  [2, 'tell-boy', 'Soy Anna. ¿Y tú?', 'memo'],
  [2, 'tell-boy', '¿Y tú? Me llamo Anna.', 'memo'],
  [2, 'tell-boy', 'Mi nombre es Anna. ¿Tu nombre?', 'memo'],
  [3, 'hi-cat', 'Hola, ¿tu nombre?', 'cat-name'],
  [3, 'say-me', 'No soy yo', 'me-no'],
  [4, 'say-looks', 'Mirar la Fonda Lupita', 'watch'],
  [5, 'its-me', 'Soy Anna', 'bus'],
  [5, 'greet-pan', 'Buenos días, señor. ¿Cómo se llama?', 'pan-name'],
  [5, 'greet-pan', 'Buenos días. ¿Su nombre?', 'pan-name'],
  [6, 'ask-who', '¿Cómo se llama?', 'its-memo'],
  [6, 'bus-name', '¿Tu nombre?', 'bus-says'],
];

const read = (id: string) => JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit;
/** The same for L0-U02. */
const second: typeof cases = [
  [1, 'say-lock', 'Yo cierra la puerta', 'gets'],
  [1, 'say-lock', 'Usted cierra la puerta', 'lock-you'],
  [1, 'say-bath', 'Sí', 'bath-ok'],
  [1, 'say-lost', 'No', 'lost-ok'],
  [1, 'say-lost', 'Más despacio', 'lost-ok'],
  [2, 'seek-1', 'Sí', 'cold'],
  [2, 'say-blue', 'No, es azul', 'coffee'],
  [2, 'say-opens', 'Yo no. Doña Lupe.', 'drop'],
  [3, 'say-open', 'Yo cierro la puerta', 'open-shut'],
  [3, 'say-open', '¡Voy!', 'inside'],
  [4, 'repeat', '¿Qué?', 'guests'],
  [4, 'say-this', 'No, este es el baño', 'saved'],
  [4, 'say-this', 'No, este no es el baño', 'broom'],
  [4, 'say-this', 'No, no es el baño. El baño es este.', 'saved'],
  [4, 'say-rule', 'Yo', 'laughs'],
  [4, 'say-rule', 'Son las ocho', 'laughs'],
  [5, 'say-can', 'No puedo', 'can-no'],
  [5, 'ask-go', '¿Usted ir?', 'low'],
  [6, 'say-big', 'Esta abre la puerta', 'sure'],
  [6, 'say-coming', 'Soy Anna', 'm-asks'],
];

const all = [[read('L1-U04'), cases], [read('L0-U01'), first], [read('L0-U02'), second]] as const;

test.each(all.flatMap(([unit, list]) => list.map((c) => ({ unit, c }))))('$unit.id scene $c.0, $c.1: "$c.2" leads to $c.3', ({ unit, c: [session, beat, answer, reply, flags = []] }) => {
  const scene = unit.play?.scenes.find((s) => s.session === session);
  if (!scene) throw new Error(`no scene ${session}`);
  expect(advance(scene, { ...start(scene), at: beat, flags }, { type: 'said', text: answer }).at).toBe(reply);
});
