/** Item types mirror `$defs/item_*` of the skill's unit.schema.json exactly (see content-types.test.ts). */
import { describe, expect, test } from 'vitest';
import type * as T from '../../src/content/types';
import { at, hasSkill, k, load } from './schema-keys';

const base = { id: true, type: true, targets: true, skill: true, explain_en: true, voices: true } as const;

const items: [string, string[]][] = [
  ['prequestion', k<T.PrequestionItem>({ ...base, question_en: true, audio_es: true, options: true, answer: true, options_lang: true })],
  ['choice', k<T.ChoiceItem>({ ...base, variant: true, use: true, humor: true, prompt_en: true, prompt_es: true, audio_es: true, options: true, options_lang: true, answer: true, evaluation: true, scored_listening: true, error_options: true })],
  ['structured_input', k<T.StructuredInputItem>({ ...base, stimulus_es: true, audio_only: true, cue: true, question_en: true, options: true, answer: true })],
  ['mystery', k<T.MysteryItem>({ ...base, stimulus_es: true, cue: true, suspects: true, answer: true, question_en: true })],
  ['cloze', k<T.ClozeItem>({ ...base, text_es: true, en: true, answers: true, hint_en: true, prompt_kind: true })],
  ['build', k<T.BuildItem>({ ...base, target_es: true, en: true, distractors: true, prompt_kind: true, situation_en: true })],
  ['produce', k<T.ProduceItem>({ ...base, prompt_kind: true, prompt: true, image: true, answers: true, free: true })],
  ['speak', k<T.SpeakItem>({ ...base, prompt_kind: true, prompt: true, model_es: true, model_after: true, rehearsal: true, anchor: true, planning_seconds: true, free: true, pseudo: true, baseline: true })],
  ['dictation', k<T.DictationItem>({ ...base, text_es: true, linking: true })],
  ['minimal_pair', k<T.MinimalPairItem>({ ...base, contrast: true, labels: true, trials: true })],
  ['stress_tap', k<T.StressTapItem>({ ...base, es: true, syllables: true, stressed: true, pseudo: true, audio_first: true })],
  ['sound_match', k<T.SoundMatchItem>({ ...base, written_es: true, options_es: true, answer: true, pseudo: true, pseudo_options: true })],
  ['decode', k<T.DecodeItem>({ ...base, text_es: true, task: true, answer: true, linking: true })],
];

describe('item types mirror the schema', () => {
  test.skipIf(!hasSkill).each(items)('item_%s', (type, keys) => {
    expect(keys).toEqual(at(load('unit.schema.json'), `$defs.item_${type}`));
  });

  test.skipIf(!hasSkill)('minimal_pair trials', () => {
    expect(k<T.MinimalPairTrial>({ es: true, label: true, held_out: true, gloss_en: true })).toEqual(
      at(load('unit.schema.json'), '$defs.item_minimal_pair.trials.[]'),
    );
  });

  test.skipIf(!hasSkill)('the item union covers every item def in the schema', () => {
    const defs = Object.keys(load('unit.schema.json').$defs ?? {}).filter((d) => d.startsWith('item_')).map((d) => d.slice(5));
    expect(items.map(([t]) => t).sort()).toEqual(defs.sort());
  });
});
