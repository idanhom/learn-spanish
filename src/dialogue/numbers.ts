/**
 * Digits read as Spanish number words (mechanics "Fields added after the first build": patterns and learner input
 * are compared with digits read as their number words). 0 to 999 999; the words are folded later with the input.
 */

import { fold, normalize } from '../checker/normalize';

const SMALL = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece',
  'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós',
  'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
];
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const HUNDREDS = [
  '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos',
  'novecientos',
];

function below100(n: number): string {
  if (n < 30) return SMALL[n] as string;
  const t = TENS[Math.floor(n / 10)] as string;
  return n % 10 ? `${t} y ${SMALL[n % 10] as string}` : t;
}

function below1000(n: number): string {
  if (n === 100) return 'cien';
  const h = HUNDREDS[Math.floor(n / 100)] as string;
  const r = n % 100;
  return [h, r || !h ? below100(r) : ''].filter(Boolean).join(' ');
}

/** Spanish words for a whole number from 0 to 999 999; the digits themselves above that. */
export function numberWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999) return String(n);
  if (n < 1000) return below1000(n);
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  const head = th === 1 ? 'mil' : `${below1000(th)} mil`;
  return r ? `${head} ${below1000(r)}` : head;
}

const NUMBER_TOKENS = new Set([...SMALL, ...TENS, ...HUNDREDS, 'cien', 'mil'].filter(Boolean).map((w) => fold(w)));

/**
 * True for a Spanish number word ("sesenta", "treinta y uno"): what a learner might write in digits instead (S81).
 * The articles *un* and *una* are none.
 */
export function isNumberWord(text: string): boolean {
  const w = fold(normalize(text)).match(/[a-zñ]+/g) ?? [];
  return w.length > 0 && w.some((x) => x !== 'y') && w.every((x) => x === 'y' || NUMBER_TOKENS.has(x));
}

/**
 * The forms a number word ending in "uno" takes before a noun: 1 hermano is "un hermano", 1 hermana "una hermana",
 * 21 años "veintiún años". Used as alternatives for a token that came from digits.
 */
export function unoForms(word: string): string[] {
  if (!word.endsWith('uno')) return [word];
  const stem = word.slice(0, -1);
  return [word, stem, `${stem}a`];
}
