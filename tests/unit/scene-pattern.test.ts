import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Unit } from '../../src/content/types';
import { patterns } from '../../src/content';
import { opened, patternCard, rowOf } from '../../src/scene/pattern';
import type { LineBeat, PlayScene, SceneState } from '../../src/scene/types';
import type { AppEvent } from '../../src/store/events';
import { at as keysAt, hasSkill, k, load } from './schema-keys';
import type { Pattern, PatternFile } from '../../src/content/types';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const unit = (id: string) => units.find((u) => u.id === id) as Unit;
const scene = (id: string) => units.flatMap((u) => u.play?.scenes ?? []).find((s) => s.id === id) as PlayScene;
const line = (s: PlayScene, id: string) => s.beats.find((b) => b.id === id) as LineBeat;
const state = (at: string, path: string[] = []): SceneState => ({ at, path, facts: {}, flags: [] });
const card = (sc: string, beat: string, path: string[] = []) => {
  const s = scene(sc);
  const pattern = rowOf(line(s, beat), s, state(beat, path), patterns);
  return pattern && patternCard(pattern, unit(sc.split('.')[1] as string), s, state(beat, path), units);
};

describe('the Grammar row of a line (S62)', () => {
  test('sits only on a line that names a pattern', () => {
    expect(card('scn.L0-U01.sign', 'you')?.pattern.id).toBe('pt.es-soy');
    expect(card('scn.L0-U01.sign', 'you-yes')).toBeUndefined();
  });

  test('is offered once per pattern in a scene, and stays when the same line comes back', () => {
    const s = scene('scn.L0-U01.sign');
    const again: PlayScene = { ...s, beats: [...s.beats, { ...line(s, 'you'), id: 'you-2' }] };
    expect(rowOf(line(again, 'you-2'), again, state('you-2', ['you']), patterns)).toBeUndefined();
    expect(rowOf(line(again, 'you'), again, state('you', ['you', 'is-you']), patterns)?.id).toBe('pt.es-soy');
  });

  test('never shows on a line to catch by ear, whatever the content says', () => {
    const s = scene('scn.L0-U01.sign');
    expect(rowOf({ ...line(s, 'you'), by_ear: true }, s, state('you'), patterns)).toBeUndefined();
  });
});

describe('what the card holds', () => {
  test('before the note: the short sentence and the unit that teaches it', () => {
    expect(card('scn.L0-U01.sign', 'you')).toMatchObject({ note: null, later: { in: 'unit', title: unit('L0-U03').title } });
    expect(card('scn.L0-U02.kitchen', 'tub-ok')).toMatchObject({ note: null, later: null });
  });

  test('in the scene of the note: short before it, full after it', () => {
    expect(card('scn.L0-U01.names', 'boy-usted')).toMatchObject({ note: null, later: { in: 'here' } });
    expect(card('scn.L0-U01.names', 'boy-usted', ['g1'])?.note?.id).toBe('gr.tu-usted');
  });

  test('in a later scene, and in a later unit, the note was met', () => {
    expect(card('scn.L0-U01.bus', 'call')).toMatchObject({ note: { id: 'gr.tu-usted' }, later: null });
    expect(card('scn.L0-U02.eight', 'is-this')?.note?.id).toBe('gr.question-marks');
  });

  test('a unit that is not loaded is not pointed at', () => {
    const s = scene('scn.L0-U01.sign');
    const p = patterns.find((x) => x.id === 'pt.es-soy') as Pattern;
    expect(patternCard(p, unit('L0-U01'), s, state('you'), [unit('L0-U01')])).toMatchObject({ note: null, later: null });
  });
});

test('a pattern counts as opened once its card was, and other lookups do not count', () => {
  const e = (source: string, ref: string) => ({ type: 'exposure', items: [], source, ref }) as unknown as AppEvent;
  expect(opened([e('lookup', 'pt.es-soy'), e('grammar', 'pt.usted-tu')], 'pt.es-soy')).toBe(false);
  expect(opened([e('grammar', 'pt.es-soy')], 'pt.es-soy')).toBe(true);
  expect(opened([e('grammar', 'pt.usted-tu')])).toBe(true);
});

test.skipIf(!hasSkill)('the types mirror the schema', () => {
  const schema = load('patterns.schema.json');
  expect(k<PatternFile>({ schema: true, patterns: true })).toEqual(keysAt(schema, ''));
  expect(k<Pattern>({ id: true, topic_es: true, topic_en: true, rows: true, say_en: true, taught: true })).toEqual(keysAt(schema, 'patterns.[]'));
  expect(k<Pattern['rows'][number]>({ es: true, en: true, mark: true })).toEqual(keysAt(schema, 'patterns.[].rows.[]'));
});
