/**
 * The expected answer of a trial, for the `?debug=1` hook that drives verify-browser (`window.__ls.answer()`).
 * Never used to grade (pure).
 */
import { formAnswers } from '../planner/intro';
import type { Trial } from '../planner/types';
import type { Lexeme } from '../content/types';
import { displayIndex, optionOrder, orderSeed, shownOrder } from './order';

export type Expected = { kind: 'option'; index: number } | { kind: 'text'; text: string } | { kind: 'none' };

/**
 * The order an item's tap options are shown in, as its renderer computes it (src/exercises/order.ts): option texts
 * keep an order of their own (amounts, yes and no) or are shuffled; suspects and sounds are always shuffled.
 */
export function itemOptionOrder(it: NonNullable<Trial['item']>, seed: string): number[] {
  switch (it.type) {
    case 'choice':
    case 'prequestion':
    case 'structured_input':
      return shownOrder(it.options, seed);
    case 'mystery':
      return optionOrder(it.suspects.length, seed);
    case 'sound_match':
      return optionOrder(it.options_es.length, seed);
    default:
      return [];
  }
}

/**
 * `sessionSeed` is the running session's seed: with it, an option answer is the place on screen (options are shown
 * in a seeded order); without it, the authored index.
 */
export function expectedAnswer(trial: Trial, lexeme?: Lexeme, sessionSeed?: string): Expected {
  const it = trial.item;
  if (it) {
    switch (it.type) {
      case 'choice':
      case 'prequestion':
      case 'structured_input':
      case 'mystery':
      case 'sound_match': {
        if (sessionSeed === undefined) return { kind: 'option', index: it.answer };
        const order = itemOptionOrder(it, orderSeed(sessionSeed, trial.key));
        return { kind: 'option', index: displayIndex(order, it.answer) };
      }
      case 'stress_tap':
        return { kind: 'option', index: it.stressed };
      case 'cloze':
      case 'produce':
        return it.type === 'produce' && it.free ? { kind: 'none' } : { kind: 'text', text: it.answers[0] ?? '' };
      case 'build':
        return { kind: 'text', text: it.target_es };
      case 'dictation':
        return { kind: 'text', text: it.text_es };
      case 'decode':
        return { kind: 'text', text: String(it.answer) };
      default:
        return { kind: 'none' };
    }
  }
  const lx = trial.lexeme ?? lexeme;
  if (!lx) return { kind: 'none' };
  if (trial.kind === 'intro_form' || trial.direction === 'en_es_typed' || trial.direction === 'image_es' || trial.direction === 'en_es_spoken') {
    return { kind: 'text', text: formAnswers(lx)[0] ?? lx.es };
  }
  if (trial.kind === 'present' || trial.kind === 'contrast') return { kind: 'none' };
  return { kind: 'text', text: lx.gloss_en };
}
