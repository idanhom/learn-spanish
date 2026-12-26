/**
 * Today after "Done for today": the screen says that the day's lesson is done, so the reviews it still offers read as
 * extra (open item 26: "Reviews only" was the whole answer).
 */
import { describe, expect, test } from 'vitest';
import { lessonDoneOn } from '../../src/planner/progress';
import type { AppEvent, EventInput } from '../../src/store/events';
import { stamp } from './helpers/logs';

const T0 = Date.UTC(2026, 11, 1, 15);
const DAY = 86_400_000;
const day = (ts: number) => stamp({ type: 'kit', question: 'q', text: 't' }, ts).day;
const step = (o: Partial<Extract<EventInput, { type: 'step' }>>, ts: number): AppEvent =>
  stamp({ type: 'step', unit: 'L0-U01', n: 1, activity: 'a1', kind: 'words', strand: 'language', ms: 1, completed: true, context: 'unit', ...o }, ts);

describe('the lesson of the day is done', () => {
  test('after a finished step of a classic lesson, or a finished scene', () => {
    expect(lessonDoneOn([step({}, T0)], day(T0))).toBe(true);
    expect(lessonDoneOn([step({ kind: 'scene', activity: 'scn.L0-U01.sign', context: 'replay' }, T0)], day(T0))).toBe(true);
  });

  test('not after reviews, a step met again, an episode heard again, or a step left unfinished', () => {
    expect(lessonDoneOn([step({ kind: 'review', context: 'review' }, T0)], day(T0))).toBe(false);
    expect(lessonDoneOn([step({ kind: 'grammar', context: 'reencounter' }, T0)], day(T0))).toBe(false);
    expect(lessonDoneOn([step({ kind: 'episode', context: 'replay' }, T0)], day(T0))).toBe(false);
    expect(lessonDoneOn([step({ completed: false }, T0)], day(T0))).toBe(false);
  });

  test('not after a scene of an earlier day played again', () => {
    const scene = { kind: 'scene', activity: 'scn.L0-U01.sign', context: 'replay' } as const;
    expect(lessonDoneOn([step(scene, T0), step(scene, T0 + DAY)], day(T0 + DAY))).toBe(false);
    expect(lessonDoneOn([step(scene, T0), step(scene, T0 + 60_000)], day(T0))).toBe(true);
  });

  test('not on the day after', () => {
    expect(lessonDoneOn([step({}, T0)], day(T0 + DAY))).toBe(false);
  });
});
