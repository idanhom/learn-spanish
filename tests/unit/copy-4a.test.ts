import { describe, expect, test } from 'vitest';
import { copy, lookup } from '../../src/copy';
import { GAME_ELEMENTS } from '../../src/habits/game';
import { CODE_CREDITS } from '../../src/credits/static';
import { ERROR_CATEGORIES } from '../../src/progress/notebook';
import { STRANDS } from '../../src/planner/strands';

const DASHES = new RegExp(`[${String.fromCharCode(0x2013)}${String.fromCharCode(0x2014)}]`);
const PART_4A = ['voices', 'recorder', 'progress', 'habits', 'summary', 'log', 'notebook', 'speaking', 'settings', 'credits', 'about', 'backup'] as const;

function strings(node: unknown): string[] {
  if (typeof node === 'string') return [node];
  if (node && typeof node === 'object') return Object.values(node).flatMap(strings);
  return [];
}

describe('part 4a copy (MOT-04, MOT-05, MOT-13, APP-02, S6)', () => {
  const all = PART_4A.flatMap((k) => strings((copy as Record<string, unknown>)[k]));

  test('templated paths resolve for every value they take', () => {
    for (const k of ['first_success', 'achieved']) expect(lookup(`progress.cando_${k}`)).toBeDefined();
    for (const k of ['listening', 'reading', 'writing', 'speaking']) expect(lookup(`progress.skill_${k}`)).toBeDefined();
    for (const k of ['time', 'checks', 'notebook', 'speaking', 'log']) expect(lookup(`progress.views.${k}`)).toBeDefined();
    for (const k of STRANDS) expect(lookup(`progress.strands.${k}`)).toBeDefined();
    for (const k of ['video', 'podcast', 'reading', 'other']) expect(lookup(`progress.input_kinds.${k}`)).toBeDefined();
    for (const k of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) expect(lookup(`habits.days.${k}`)).toBeDefined();
    for (const k of ['write', 'review_day14', 'review_below']) expect(lookup(`habits.prompt_${k}`)).toBeDefined();
    for (const k of ['week', 'month', 'gap']) expect(lookup(`planner.fresh_${k}`)).toBeDefined();
    for (const k of GAME_ELEMENTS) expect(lookup(`settings.game.${k}`)).toBeDefined();
    for (const k of ERROR_CATEGORIES) expect(lookup(`notebook.categories.${k}`)).toBeDefined();
    for (const k of ['app', 'tutor', 'self']) expect(lookup(`notebook.sources.${k}`)).toBeDefined();
    for (const k of ['repeat', 'situation', 'picture', 'question_es', 'translate_en', 'cue', 'personal', 'pseudo', 'kit', 'other']) {
      expect(lookup(`speaking.tasks.${k}`)).toBeDefined();
    }
    for (const c of CODE_CREDITS) expect(lookup(`credits.notes.${c.noteKey}`)).toBeDefined();
    for (const k of ['raise_target', 'raise_minutes', 'target_saved', 'minutes_saved']) expect(lookup(`habits.${k}`)).toBeDefined();
    for (const k of ['pinned_first', 'pinned_baseline']) expect(lookup(`recorder.${k}`)).toBeDefined();
    for (const k of ['check_open', 'check_later', 'check_placed_out']) expect(lookup(`progress.${k}`)).toBeDefined();
    for (const k of ['fixed_last', 'again_last']) expect(lookup(`notebook.${k}`)).toBeDefined();
    for (const k of ['cando_first', 'cando_achieved']) expect(lookup(`summary.${k}`)).toBeDefined();
    for (const k of ['answers', 'new', 'reviews']) for (const s of ['', '_one']) expect(lookup(`summary.part_${k}${s}`)).toBeDefined();
  });

  test('the S6 notice is word for word, with a plain privacy line', () => {
    expect(lookup('about.native_pending')).toBe('The Spanish in this app was drafted with AI and checked by automated reviewers. Review by a native speaker is still pending.');
    expect(lookup('about.privacy_line')).toBe('No account. Nothing leaves this device.');
  });

  test('no dashes, guilt, obligation or person praise; no streaks; no count next to a level word', () => {
    for (const s of all) {
      expect(s, s).not.toMatch(DASHES);
      expect(s.toLowerCase(), s).not.toMatch(/lose your|don't let|disappoint|\bsad\b|ashamed|last chance|too late|you should|you must|you have to/);
      expect(s.toLowerCase(), s).not.toMatch(/\b(genius|smart|talented|natural|gifted|brilliant)\b/);
      expect(s.toLowerCase(), s).not.toMatch(/\bstreak (count|length)|\b(21|30) days\b.{0,40}\bhabit|\bhabit\b.{0,40}\b(21|30) days/);
      expect(s.toLowerCase(), s).not.toMatch(/\{[a-z]+\}\s*(min|minutes|h|hours|steps|lessons)\b.{0,20}\b(level|fluent|fluency)\b/);
      expect(s.toLowerCase(), s).not.toMatch(/semester/);
    }
  });
});
