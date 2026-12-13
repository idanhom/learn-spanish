/**
 * The expected answer of a trial, for the `?debug=1` hook that drives verify-browser (`window.__ls.answer()`).
 * Never used to grade (pure).
 */
import { formAnswers } from '../planner/intro';
import type { Trial } from '../planner/types';
import type { Lexeme } from '../content/types';

export type Expected = { kind: 'option'; index: number } | { kind: 'text'; text: string } | { kind: 'none' };

export function expectedAnswer(trial: Trial, lexeme?: Lexeme): Expected {
  const it = trial.item;
  if (it) {
    switch (it.type) {
      case 'choice':
      case 'prequestion':
      case 'structured_input':
      case 'mystery':
      case 'sound_match':
        return { kind: 'option', index: it.answer };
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
