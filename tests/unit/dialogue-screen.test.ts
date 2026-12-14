/**
 * What a conversation screen shows beside the lines (review 2026-12-14): the unit's place only on the unit's anchor
 * task (SPK-21: the setting cues the scene, so a wrong one misleads), and the "hints cost nothing" note only where
 * that is true, never in a check run, where showing hints makes the run practice (ASM-12).
 */
import { expect, test } from 'vitest';
import { runCaptions, settingFor, stepDownNote } from '../../src/dialogue';
import type { Setting } from '../../src/content/course-types';
import { fixtureUnit as unit } from './helpers/planner';

const settings = [{ id: unit.setting, name_es: 'la terminal de autobuses' }, { id: 'other', name_es: 'la cocina' }] as Setting[];

test('only the anchor task shows the unit setting', () => {
  expect(settingFor(unit, unit.anchor_task.dialogue, settings)?.name_es).toBe('la terminal de autobuses');
  const other = unit.dialogues.find((d) => d.id !== unit.anchor_task.dialogue);
  if (!other) throw new Error('fixture needs a second dialogue');
  expect(settingFor(unit, other.id, settings)).toBeUndefined();
  expect(settingFor(unit, unit.check.cando_task, settings)).toBeUndefined();
});

test('the "hints cost nothing" note: not with ready-made lines, not in a check run', () => {
  expect(stepDownNote('cued', 'task')).toBe(true);
  expect(stepDownNote('free', 'rerun')).toBe(true);
  expect(stepDownNote('scripted', 'task')).toBe(false);
  expect(stepDownNote('cued', 'check')).toBe(false);
  expect(stepDownNote('free', 'check')).toBe(false);
});

test('captions: on in practice and in "Run it again", off only in the first run of a check (S13)', () => {
  expect(runCaptions(undefined, false)).toBe(true);
  expect(runCaptions(false, false)).toBe(false);
  // "Run it again" after a check is practice: the partner's text shows again.
  expect(runCaptions(false, true)).toBe(true);
  // It hid the text after a practice run too.
  expect(runCaptions(undefined, true)).toBe(true);
  expect(runCaptions(true, true)).toBe(true);
});
