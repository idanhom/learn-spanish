import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, test } from 'vitest';
import { TABS } from '../../src/app/router';
import type { ErrandFamily } from '../../src/content/types';
import { STEP_NAMES } from '../../src/progress/SessionSummaryCard';
import { lookup } from '../../src/copy';

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p, ext) : ext.test(f) ? [p] : [];
  });
}

describe('copy lives in en.json (app-architecture "Build, test and deploy")', () => {
  test('no JSX text with letters in any component', () => {
    const found: string[] = [];
    for (const f of files('src', /\.tsx$/)) {
      const sf = ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
      const visit = (n: ts.Node) => {
        if (ts.isJsxText(n) && /\p{L}/u.test(n.getText())) found.push(`${f}: ${n.getText().trim()}`);
        ts.forEachChild(n, visit);
      };
      visit(sf);
    }
    expect(found).toEqual([]);
  });

  test('every literal t() path names a string in en.json', () => {
    const missing: string[] = [];
    for (const f of files('src', /\.tsx?$/)) {
      for (const m of readFileSync(f, 'utf8').matchAll(/\bt\('([a-z0-9_.]+)'/g)) {
        if (lookup(m[1] as string) === undefined) missing.push(`${f}: ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });

  test('templated paths resolve for every value they take', () => {
    for (const k of ['echo', 'review', 'reencounter', 'probe', 'check', 'listening']) expect(lookup(`session.names.${k}`)).toBeDefined();
    for (const k of ['ok', 'accent', 'spelling', 'boundary', 'missing', 'wrong']) expect(lookup(`dictation.classes.${k}`)).toBeDefined();
    for (const k of ['person', 'number', 'gender', 'register', 'other']) expect(lookup(`mystery.cue.${k}`)).toBeDefined();
    for (const k of ['continue', 'start', 'practice', 'welcome', 'reviews', 'minimum', 'placeout', 'skip', 'skip_continue', 'conversation', 'replay']) expect(lookup(`planner.choices.${k}`)).toBeDefined();
    for (const k of ['system', 'light', 'dark']) expect(lookup(`shell.theme_${k}`)).toBeDefined();
    for (const k of TABS) expect(lookup(`tabs.${k}`)).toBeDefined();
    for (const k of ['held_budget', 'held_accuracy', 'welcome_back', 'strands_missing']) expect(lookup(`planner.${k}`)).toBeDefined();
    for (const k of ['hint', 'english', 'verb_person', 'verb_tense', 'article', 'number', 'register', 'missing', 'extra', 'generic']) {
      if (k !== 'hint') expect(lookup(`checker.prompts.${k}`)).toBeDefined();
    }
    // Story player and dialogue UI (part 3b)
    expect(lookup('session.names.carriers')).toBeDefined();
    for (const k of STEP_NAMES) expect(lookup(`session.names.${k}`), k).toBeDefined();
    for (const k of ['today', 'tomorrow', 'yesterday', 'on_weekday', 'on_date']) expect(lookup(`dates.${k}`)).toBeDefined();
    for (const k of ['prediction', 'scene', 'branch', 'resolution', 'questions', 'open']) expect(lookup(`story.parts.${k}`)).toBeDefined();
    for (const k of ['scripted', 'cued', 'free']) {
      expect(lookup(`dialogue.levels.${k}`)).toBeDefined();
      expect(lookup(`dialogue.start_level.${k}`)).toBeDefined();
      expect(lookup(`dialogue.level_${k}`)).toBeDefined();
    }
    for (const k of ['attempt', 'repeat', 'check_passed', 'check_practice', 'check_missed', 'register_tu', 'register_usted', 'register_ustedes']) {
      expect(lookup(`dialogue.${k}`)).toBeDefined();
    }
    // The errand families (S42): the course names them by id, the learner reads these labels.
    const families: ErrandFamily[] = ['transport', 'shops', 'food', 'help'];
    for (const k of families) expect(lookup(`dialogue.errand_family.${k}`), k).toBeDefined();
  });
});
