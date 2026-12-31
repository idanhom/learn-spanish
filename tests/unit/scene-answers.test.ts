import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Course } from '../../src/content/course-types';
import { buildLexiconIndex } from '../../src/content/lexicon';
import type { Unit, UnitId } from '../../src/content/types';
import { advance, start } from '../../src/scene/engine';
import { verdict } from '../../src/scene/verdict';

/** What a beginner types: [session, beat, answer, the beat it must lead to, flags already set]. */
type Row = [session: number, beat: string, answer: string, reply: string, flags?: string[]];

/** Natural answers that a scene once refused, took for their opposite or caught in a loop. */
const ANSWERS: Record<string, Row[]> = {
  'L0-U01': [
    [1, 'you-truth', 'Yo soy', 'you-yes'],
    [1, 'you-truth', 'No soy yo', 'you-no'],
    [1, 'you-truth', 'No, no soy yo', 'you-no'],
    [1, 'you-truth', 'No, no, soy yo', 'you-yes'],
    [1, 'you-truth', 'No, soy yo', 'you-yes'],
    [1, 'you-truth', 'Yo no', 'you-no'],
    [1, 'you-truth', 'Yo', 'you-yes'],
    [5, 'its-me', '¡No! ¡Soy yo!', 'bus'],
    [5, 'its-me', 'No soy Beto', 'who-2'],
    [1, 'say-name', 'Mi nombre es Anna', 'glad'],
    [2, 'tell-f', 'Me llamo Anna. ¿Cómo se llama?', 'f-name'],
    [2, 'tell-boy', 'Soy Anna. ¿Y tú?', 'memo'],
    [2, 'tell-boy', '¿Y tú? Me llamo Anna.', 'memo'],
    [2, 'tell-boy', 'Mi nombre es Anna. ¿Tu nombre?', 'memo'],
    [3, 'hi-cat', 'Hola, ¿tu nombre?', 'cat-name'],
    [3, 'say-me', 'No soy yo', 'me-no'],
    [4, 'say-looks', 'Mirar la Fonda Lupita', 'watch'],
    [5, 'its-me', 'Soy Anna', 'bus'],
    [5, 'greet-pan', 'Buenos días, señor. ¿Cómo se llama?', 'deep-voice'],
    [5, 'greet-pan', 'Buenos días. ¿Su nombre?', 'deep-voice'],
    [6, 'ask-who', '¿Cómo se llama?', 'its-memo'],
    [6, 'bus-name', '¿Tu nombre?', 'bus-says'],
  ],
  'L0-U02': [
    [1, 'say-lock', 'Yo cierra la puerta', 'hands-over'],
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
    [6, 'say-coming', 'Soy Anna', 'gone-out'],
  ],
  'L0-U03': [
    [1, 'say-me', 'Anna', 'nick-0'],
    [1, 'say-me', 'No entiendo', 'say-me-no'],
    [1, 'say-me', 'Soy Anna', 'nick-0'],
    [1, 'say-origin', 'Soy de Puebla', 'joked'],
    [1, 'say-origin', 'Yo soy de Escocia', 'told'],
    [1, 'say-origin', 'Canadá', 'told'],
    [1, 'say-origin', 'Londres', 'told'],
    [1, 'say-origin', 'No soy de aquí, soy de Canadá', 'told'],
    [1, 'say-origin', 'No soy de Puebla', 'say-origin-no'],
    [1, 'say-english', 'No hablo inglés', 'say-english-no'],
    [1, 'say-blue', 'Sí, la puerta', 'blue-ok'],
    [1, 'say-nine', 'Diez', 'nine-no'],
    [1, 'ask-back', '¿Y usted?', 'mari-from'],
    [2, 'say-city', 'No', 'say-city-no'],
    [2, 'ask-f', '¿De dónde eres?', 'ask-f-tu'],
    [2, 'say-true', 'Soy de Puebla', 'true-no'],
    [2, 'say-true', 'No, no soy de Puebla. Soy de Canadá.', 'which'],
    [2, 'say-true', 'Soy de una ciudad de Canadá', 'which'],
    [2, 'say-which', 'Es mi ciudad', 'w4'],
    [2, 'say-twelve', 'A las once', 'say-twelve-no'],
    [3, 'say-he', 'Hablo un poco de español', 'he-me'],
    [3, 'say-he', 'Un poco', 'hat'],
    [3, 'say-he', 'No habla español', 'say-he-no'],
    [3, 'say-little', 'Muy bueno', 'b-tease-2'],
    [3, 'say-kitchen', 'Dice: buenas noches', 'm-night'],
    [3, 'say-works', 'Trabajo aquí', 'works-me'],
    [3, 'say-notmex', 'Es mexicano', 'say-notmex-no'],
    [4, 'ask-or', '¿Doce?', 'memo-twelve'],
    [4, 'say-but', 'No es grande', 'but-more'],
    [4, 'say-but', 'Es muy buena', 'b-proud'],
    [4, 'say-but', 'No es buena', 'say-but-no'],
    [4, 'say-slow', 'No', 'memo-slow'],
    [4, 'ask-know', '¿Ya conoces a Mariana?', 'know-tu'],
    [4, 'say-notknow', 'Sí, conozco el restaurante', 'know-yes'],
    [5, 'say-big', 'No es muy grande', 'm-lang'],
    [5, 'say-beto', 'Estudio inglés', 'beto-me'],
    [5, 'say-tease', 'No, no es bueno', 'beto-ay'],
    [5, 'say-know', 'No conozco Puebla', 'clock'],
    [5, 'say-from', 'Soy de Puebla', 'not-puebla'],
    [5, 'say-arch', 'No, no trabaja aquí', 'say-arch-no'],
    [5, 'say-from', 'No soy de Puebla, soy de Canadá', 'm-big'],
  ],
  'L0-U04': [
    [1, 'say-why', 'Trabajo en Puebla', 'why-work'],
    [1, 'say-why', 'Estudio y trabajo', 'why-both'],
    [1, 'say-bit', 'No trabajo', 'm-no'],
    [1, 'say-one', 'Dos, gracias', 'one-more'],
    [1, 'ask-free', '¿Doce pesos?', 'l-nono'],
    [1, 'say-concha', 'No, gracias', 'concha-more'],
    [1, 'say-one', 'No, gracias', 'w3'],
    [1, 'say-twelve', 'Quince', 'twelve-more'],
    [2, 'say-total', 'Quince', 'f-money'],
    [2, 'say-wants', 'Quiero un pan', 'wants-me'],
    [2, 'say-for', 'Memo', 'memo-back'],
    [3, 'say-drinks', 'Tomo agua', 'drinks-me'],
    [3, 'say-there', 'No hay conchas', 'l-none'],
    [3, 'say-buy', 'Beto', 'say-buy-no'],
    [3, 'say-buy', 'Yo no', 'say-buy-no'],
    [3, 'say-much', 'Son trece', 'b-change'],
    [4, 'say-order', 'Un café y una concha', 'order-more'],
    [4, 'say-three', 'Gracias', 'three-more'],
    [4, 'say-three', 'No, no son dos pesos', 'say-three-no'],
    [4, 'say-memo', 'Quiero tres conchas', 'memo-me'],
    [5, 'ask-lupe', '¿Qué quieres tomar?', 'lupe-tu'],
    [5, 'say-nofree', 'Yo pago', 'l-gives'],
    [5, 'say-nofree', 'No pago', 'say-nofree-no'],
    [5, 'say-something', 'No hay dinero', 'l-covers'],
    [5, 'say-buys', 'Compro algo', 'buys-me'],
    [4, 'say-order', 'Un café y tres conchas', 'order-more'],
    [4, 'say-cost', 'Cuesta quince', 'say-cost-no'],
    [4, 'say-cost', 'No cuestan mucho. Cuestan cinco pesos.', 'memo-buy'],
    [4, 'say-cost', 'No cuestan cinco pesos', 'say-cost-no'],
    [4, 'say-cost', 'No, cuestan cinco pesos', 'memo-buy'],
    [4, 'say-free', 'No, es gratis', 'memo-thanks'],
    [4, 'say-free', 'No es gratis', 'say-free-no'],
    [4, 'say-free', 'No es nada', 'memo-thanks'],
    [2, 'say-wants', 'Quiero un pan y un agua', 'wants-me'],
    [2, 'say-wants', 'Quiere un pan y un agua', 'm-gives'],
    [2, 'say-wants', 'Quiere un café', 'say-wants-no'],
    [2, 'say-wants', 'Quiere pan', 'm-gives'],
    [2, 'say-total', 'Tres conchas son quince pesos', 'f-money'],
    [2, 'say-total', 'Cinco, diez, quince', 'f-money'],
    [2, 'say-total', 'Diez o quince', 'say-total-no'],
    [2, 'say-total', 'Es quince pesos', 'f-money'],
    [2, 'say-for', 'Es para doña Lupe', 'say-for-no'],
    [4, 'say-fifteen', 'Tres son quince pesos', 'ask-more'],
    [4, 'say-fifteen', 'Trece o quince pesos', 'say-fifteen-no'],
    [4, 'say-free', 'Es un peso', 'say-free-no'],
    [2, 'say-for', 'No es para usted, es para Memo', 'memo-back'],
    [2, 'say-for', 'No es para Memo', 'say-for-no'],
    [2, 'say-for', 'Es para mi amigo Memo', 'memo-back'],
    [2, 'say-for', 'Es para mí', 'say-for-no'],
    [5, 'say-change', 'Gracias', 'change-more'],
    [5, 'say-carries', 'Lleva pan', 'carries-more'],
  ],
  'L0-U05': [
    [3, 'say-rico', 'Está delicioso', 'w4'],
    [3, 'say-rico', 'Delicioso', 'w4'],
    [3, 'say-rico', 'No está delicioso', 'rico-no'],
    [3, 'say-rico', 'No, no, es muy bueno', 'w4'],
    [3, 'say-rico', 'No, no. Está rico.', 'w4'],
    [3, 'say-rico', 'no no está rico', 'rico-no'],
    [3, 'say-rico', 'No, no está rico', 'rico-no'],
    [3, 'say-rico', 'No está rico', 'rico-no'],
    [3, 'say-rico', 'No está tan rico', 'rico-no'],
    [3, 'say-rico', 'No, está rico', 'w4'],
    [3, 'say-rico', 'Está mal', 'rico-no'],
    [3, 'say-all', 'No come todo el mole', 'say-all-no'],
    [3, 'say-all', 'No, come todo el mole', 'l-rico'],
    [3, 'say-eat', 'No comemos mole', 'say-eat-no'],
    [2, 'say-give', 'No, tienes cuarenta. Aquí tienes veinte.', 'b-thanks'],
    [2, 'say-give', 'No tienes sesenta. Tienes cuarenta. Aquí tienes veinte pesos.', 'b-thanks'],
    [2, 'say-give', 'Cuarenta y veinte son sesenta', 'b-thanks'],
    [2, 'say-give', 'Tienes cuarenta. Tengo veinte.', 'b-thanks'],
    [2, 'say-give', 'Treinta y veinte son sesenta', 'say-give-no'],
    [5, 'say-says', 'Dice que no está rico', 'say-says-no'],
    [5, 'say-says', 'Dice que está delicioso', 'l-proud'],
    [5, 'say-says', 'Dice que está muy rico', 'l-proud'],
    [2, 'say-give', 'No tienes cuarenta', 'say-give-no'],
    [2, 'say-give', 'No tienes dinero', 'say-give-no'],
    [3, 'say-rico', 'Está rica', 'rico-fem'],
    [3, 'say-rico', 'Deliciosa', 'say-rico-no'],
    [5, 'say-rico', 'Es delicioso', 'squint'],
    [5, 'say-rico', 'No, no, está delicioso', 'squint'],
    [5, 'say-rico', 'No, no está delicioso', 'rico-no'],
    [5, 'say-rico', 'No es delicioso', 'rico-no'],
    [5, 'say-rico', 'No mucho delicioso', 'rico-no'],
  ],
  'L1-U04': [
    [1, 'say-number', 'Calle de las Flores', 'number-street'],
    [1, 'say-home', 'Vives en una colonia muy bonita', 'say-home-2'],
    [1, 'say-home', 'Vives lejos del centro', 'say-home-no'],
    [2, 'say-near', 'En un departamento, cerca del centro', 'dep-ok'],
    [2, 'say-near', 'Vive en la Calle de las Flores, número 22', 'near-street'],
    [2, 'say-dep', 'No', 'dep-not'],
    [2, 'ask-with', '¿Vives con tu familia?', 'with'],
    [2, 'ask-num', 'No', 'num-q'],
    [2, 'ask-num', 'Sí', 'num-look'],
    [2, 'ask-num', 'Sí, tengo tu número', 'num-look'],
    [2, 'ask-num', '¿Cuál es tu número?', 'num-tell'],
    [2, 'ask-num', 'No tengo tu número', 'num-tell'],
    [1, 'say-home', 'No vives lejos del centro', 'whisper'],
    [1, 'say-home', 'No, vives lejos', 'say-home-no'],
    [1, 'say-home', 'Vives cerca', 'say-home-2'],
    [1, 'say-home', 'Vivo cerca del centro', 'whisper'],
    [2, 'ask-num', 'Claro', 'num-look'],
    [4, 'me-with', 'Mis padres', 'with-ok'],
    [1, 'say-home', 'No vives cerca del centro', 'say-home-no'],
    [2, 'say-learn', 'No aprendo inglés. Aprendo español.', 'learn-ok'],
    [2, 'say-learn', 'No aprendo español', 'learn-no'],
    [5, 'should', '¡No! Debes escribir tu nombre aquí.', 'sign'],
    [5, 'should', 'No debes escribir tu nombre', 'should-no'],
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
    [4, 'me-with', 'No vivo con mi familia', 'with-no'],
    [4, 'me-with', 'No vivo solo', 'with-no'],
    [4, 'me-with', 'Vivo solo', 'with-alone'],
    [4, 'me-with', 'Vivo con mi familia', 'with-ok'],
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
  ],
};

/** The answers a later unit remembers: [unit, session, beat, answer, the flag it leaves, or null for none]. */
const REMEMBERED: [UnitId, number, string, string, string | null][] = [
  ['L0-U03', 1, 'say-origin', 'Soy de Puebla', 'origin:joked'],
  ['L0-U03', 1, 'say-origin', 'Soy de Canadá', 'origin:told'],
  ['L0-U03', 1, 'say-origin', 'Londres', 'origin:told'],
  ['L0-U03', 1, 'say-origin', 'No soy de aquí, soy de Canadá', 'origin:told'],
  ['L0-U03', 1, 'say-origin', 'No soy de Puebla', null],
  ['L0-U04', 3, 'choose', 'Sí, yo pago. Es mi café.', 'beto:defended'],
  ['L0-U04', 3, 'choose', 'Beto, ¿qué dices tú?', 'beto:quiet'],
];

const units = new Map<string, Unit>();
const unitOf = (id: string): Unit => {
  if (!units.has(id)) units.set(id, JSON.parse(readFileSync(`content/units/${id}.json`, 'utf8')) as Unit);
  return units.get(id)!;
};

// As in the app: with the lexicon, one typo in a word is forgiven (S91).
const every = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => unitOf(f.slice(0, -5)));
const match = { lexicon: buildLexiconIndex(JSON.parse(readFileSync('content/course.json', 'utf8')) as Course, new Map(every.map((u) => [u.id, u]))) };

const said = (id: string, session: number, beat: string, text: string, flags: string[] = []) => {
  const unit = unitOf(id);
  const scene = unit.play?.scenes.find((s) => s.session === session);
  if (!scene) throw new Error(`${id} has no scene ${session}`);
  return advance(scene, { ...start(scene), at: beat, flags }, { type: 'said', text }, match);
};

describe.each(Object.entries(ANSWERS))('%s', (id, rows) => {
  test.each(rows)('scene %i, %s: "%s" leads to %s', (session, beat, answer, reply, flags) => {
    expect(said(id, session, beat, answer, flags).at).toBe(reply);
  });
});

test.each(REMEMBERED)('%s scene %i, %s: "%s" is remembered as %s', (id, session, beat, answer, flag) => {
  expect(said(id, session, beat, answer).flags).toEqual(flag ? [flag] : []);
});

/**
 * The lists a unit's scenes were written against (from L0-U06 on): for every typed turn the model answer, the short
 * one, the plain answer to each reply's own question, the denial and the wrong person, each with the beat it must
 * lead to. One file a unit in tests/unit/scene-answers.
 */
interface Listed { session: number; beat: string; answer: string; want: string; flags?: string[]; mark?: string }

/** What the learner sees above the reply: `good` is the check, `understood` shows the model, `none` is no mark. */
const seen = (id: string, session: number, beat: string, text: string): string => {
  const scene = unitOf(id).play!.scenes.find((s) => s.session === session)!;
  const b = scene.beats.find((x) => x.id === beat);
  if (b?.kind !== 'ask') throw new Error(`${id} scene ${session}: ${beat} is no typed turn`);
  return verdict(scene, b, text, match).kind;
};
const LISTS = 'tests/unit/scene-answers';
const listed = (existsSync(LISTS) ? readdirSync(LISTS) : []).filter((f) => f.endsWith('.json')).sort()
  .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`${LISTS}/${f}`, 'utf8')) as Listed[]] as const);

describe.each(listed)('%s, the list its scenes were written against', (id, rows) => {
  test('every answer leads where it should', () => {
    const off = rows.map((r) => ({ ...r, to: said(id, r.session, r.beat, r.answer, r.flags).at })).filter((r) => r.to !== r.want)
      .map((r) => `scene ${r.session}, ${r.beat}: "${r.answer}" leads to ${r.to}, not ${r.want}`);
    expect(off).toEqual([]);
    expect(rows.length).toBeGreaterThan(0);
  });

  // The check is stricter than the list of accepted answers (src/scene/verdict.ts), so a row may name the mark too:
  // a wrong form that the story carries must not get the check, and a right answer in other words must.
  test('every answer that names its mark gets that mark', () => {
    const off = rows.filter((r) => r.mark !== undefined).map((r) => ({ ...r, got: seen(id, r.session, r.beat, r.answer) })).filter((r) => r.got !== r.mark)
      .map((r) => `scene ${r.session}, ${r.beat}: "${r.answer}" is marked ${r.got}, not ${r.mark}`);
    expect(off).toEqual([]);
  });
});
