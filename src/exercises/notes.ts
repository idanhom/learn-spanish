/**
 * Checker notes as English lines (mechanics "Typed Spanish": accent, article, spelling, typo, variant, inverted
 * mark, ñ). The "how to type ñ" line shows on the first ñ slip of the session only. Pure.
 */
import type { Note } from '../checker/tokens';
import { t } from '../copy';

export type GlossOf = (form: string) => string;

export function noteText(n: Note, gloss: GlossOf): string {
  switch (n.kind) {
    case 'inverted_mark':
      return t('checker.notes.inverted_mark');
    case 'spain_only':
      return t('checker.notes.spain_only', { latam: n.latam });
    case 'accent':
      return t('checker.notes.accent', { letter: n.letters.join(', '), word: n.word });
    case 'accent_critical':
      return t('checker.notes.accent_critical', { a: n.word, gloss_a: gloss(n.word), b: n.typed, gloss_b: gloss(n.typed) });
    case 'article':
      return t('checker.notes.article', { answer: n.answer });
    case 'spelling':
      return t('checker.notes.spelling', { word: n.word, classes: n.classes.map((c) => t(`checker.spelling_classes.${c}`)).join(', ') });
    case 'typo':
      return t('checker.notes.typo');
    case 'n_tilde':
      return t('checker.notes.n_tilde');
  }
}

/** Lines for a list of notes; `seen` remembers note kinds shown once per session (the ñ how-to). */
export function notesText(notes: readonly Note[], gloss: GlossOf, seen: Set<string>): string[] {
  const out: string[] = [];
  for (const n of notes) {
    const line = noteText(n, gloss);
    if (!out.includes(line)) out.push(line);
    if (n.kind === 'n_tilde' && !seen.has('n_tilde_howto')) {
      seen.add('n_tilde_howto');
      out.push(t('checker.notes.n_tilde_howto'));
    }
  }
  return out;
}
