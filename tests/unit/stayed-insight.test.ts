/** S76: "Words that stayed", and what the learner's own log says about scenes, hints and the grammar taps. */
import { describe, expect, test } from 'vitest';
import { STAYED_MIN_WORDS } from '../../src/config';
import type { Unit } from '../../src/content/types';
import { insight, latestStayed, wordsThatStayed } from '../../src/learner';
import type { PlayScene } from '../../src/scene/types';
import type { AppEvent, EventInput } from '../../src/store/events';
import { review, stamp } from './helpers/logs';
import { DAY, T0, fixtureUnit } from './helpers/planner';

/** T0 is a Monday. `n` words met on day `met`, answered on day `rested`, then asked on day `asked`. */
function words(n: number, o: { met: number; rested: number; asked: number; prefix?: string; extra?: Partial<Extract<EventInput, { type: 'review' }>> }): AppEvent[] {
  const ids = Array.from({ length: n }, (_, i) => `lx.${o.prefix ?? 'w'}${i}`);
  return [
    stamp({ type: 'exposure', items: ids, source: 'intro', ref: 'a' }, T0 + o.met * DAY),
    ...ids.map((id, i) => stamp(review([`${id}:audio_meaning`], 3), T0 + o.rested * DAY + i)),
    ...ids.map((id, i) => stamp(review([`${id}:text_meaning`], 3, o.extra), T0 + o.asked * DAY + i)),
  ];
}

describe('words that stayed', () => {
  test('words met three weeks ago and asked after a week of rest, right at the first try', () => {
    const evs = words(12, { met: -30, rested: -20, asked: 1 });
    expect(wordsThatStayed(evs, T0 + 2 * DAY)).toEqual({ week: '2026-03-02', asked: 12, right: 12, shown: true });
  });

  test('a hint, a second try or a miss is asked but did not stay; an override is the learner\'s verdict', () => {
    const hinted = words(4, { met: -30, rested: -20, asked: 1, prefix: 'h', extra: { hinted: true } });
    const second = words(4, { met: -30, rested: -20, asked: 1, prefix: 's', extra: { attempts: 2 } });
    const missed = words(4, { met: -30, rested: -20, asked: 1, prefix: 'm', extra: { rating: 1 } });
    const last = missed[missed.length - 1] as AppEvent;
    const mine = stamp({ type: 'override', review: last.id, rating: 3, reason: 'my_answer_right' }, T0 + DAY + 100);
    expect(wordsThatStayed([...hinted, ...second, ...missed, mine], T0 + 2 * DAY)).toMatchObject({ asked: 12, right: 1 });
  });

  test('a word met lately, or answered within the week before, does not count', () => {
    const fresh = words(12, { met: -10, rested: -9, asked: 1 });
    const busy = words(12, { met: -30, rested: -3, asked: 1, prefix: 'b' });
    expect(wordsThatStayed([...fresh, ...busy], T0 + 2 * DAY)).toMatchObject({ asked: 0, right: 0, shown: false });
  });

  test('each word once a week, by its first answer after the rest', () => {
    const evs = words(STAYED_MIN_WORDS, { met: -30, rested: -20, asked: 1, extra: { rating: 1 } });
    const again = evs.slice(-STAYED_MIN_WORDS).map((e, i) => stamp(review([`lx.w${i}:text_meaning`], 3), e.ts + DAY));
    expect(wordsThatStayed([...evs, ...again], T0 + 3 * DAY)).toMatchObject({ asked: STAYED_MIN_WORDS, right: 0 });
  });

  test('under ten words nothing is shown; the week before stands in when this one is thin', () => {
    const few = words(STAYED_MIN_WORDS - 1, { met: -30, rested: -20, asked: 1 });
    expect(wordsThatStayed(few, T0 + 2 * DAY).shown).toBe(false);
    expect(latestStayed(few, T0 + 2 * DAY)).toBeNull();
    const lastWeek = words(11, { met: -40, rested: -30, asked: -5, prefix: 'p' });
    expect(latestStayed([...lastWeek, ...few], T0 + 2 * DAY)).toMatchObject({ week: '2026-02-23', asked: 11, right: 11 });
    expect(wordsThatStayed(lastWeek, T0 + 2 * DAY, -1)).toMatchObject({ asked: 11 });
  });

  test('grammar points are not words', () => {
    const evs = [
      stamp(review(['gr.ser:practice'], 3), T0 - 30 * DAY), stamp(review(['gr.ser:practice'], 3), T0 - 20 * DAY), stamp(review(['gr.ser:practice'], 3), T0 + DAY),
    ];
    expect(wordsThatStayed(evs, T0 + 2 * DAY).asked).toBe(0);
  });
});

describe('what the log says', () => {
  const tap = (id: string) => ({ id, type: 'choice', prompt: 'p', options: ['a', 'b', 'c'], answer: 0 });
  const scene = {
    id: 'scn.T.1', session: 1, title_en: 'Scene 1', goal_en: 'Go.', start: 'g',
    beats: [
      { id: 'g', kind: 'grammar', grammar: 'gr.x', next: 't1' },
      { id: 't1', kind: 'item', item: tap('it.tap1'), next: 't2' },
      { id: 't2', kind: 'item', item: tap('it.tap2'), next: 'a' },
      { id: 'a', kind: 'ask', input: 'type', cue_en: '', model_es: 'Hola.', targets: ['lx.hola'], unclear: 'a', expect: [{ patterns: ['hola'], next: 'end' }] },
      { id: 'end', kind: 'end' },
    ],
  } as unknown as PlayScene;
  const unit = { ...fixtureUnit, play: { scenes: [scene] } } as Unit;
  const step = (activity: string, kind: string, ms: number, ts: number, context = 'unit') => stamp({
    type: 'step', unit: unit.id, n: 1, activity, kind, strand: 'input', ms, completed: true, context,
  } as EventInput, ts);
  const first = unit.activities[0]!;

  test('real minutes of scenes and of lesson steps, against the authored ones', () => {
    const evs = [step('scn.T.1', 'scene', 6 * 60_000, T0, 'replay'), step('scn.T.1', 'scene', 10 * 60_000, T0 + DAY, 'replay'), step(first.id, first.kind, 3 * 60_000, T0 + 2)];
    const r = insight([unit], evs);
    expect(r.scenes).toEqual([{ id: 'scn.T.1', title: `${unit.title}: Scene 1`, runs: 2, minutes: 8 }]);
    expect(r.steps).toEqual([{ id: first.kind, title: first.kind, runs: 1, minutes: 3, planned: first.minutes }]);
  });

  test('hints in scenes, and whether the word came back right on a later day', () => {
    const typed = (hinted: boolean, ts: number) => stamp(review([], hinted ? 2 : 3, { item: 'scn.T.1#a', targets: ['lx.hola'], hinted, format: 'recall', context: 'lesson' }), ts);
    const evs = [typed(true, T0), typed(false, T0 + 60_000), stamp(review(['lx.hola:text_meaning'], 3), T0 + 2 * DAY), stamp(review(['lx.hola:text_meaning'], 1), T0 + 5 * DAY)];
    expect(insight([unit], evs).hints).toEqual({ typed: 2, hinted: 1, later: 1, laterRight: 1 });
  });

  test('the two taps after a note, each by its place', () => {
    const answer = (item: string, rating: 1 | 3, ts: number) => stamp(review([], rating, { item, targets: ['gr.x'], format: 'recognition', context: 'lesson' }), ts);
    const evs = [answer('it.tap1', 1, T0), answer('it.tap2', 3, T0 + 1), answer('it.tap1', 3, T0 + DAY), answer('it.tap2', 3, T0 + DAY + 1)];
    expect(insight([unit], evs).taps).toEqual([{ grammar: 'gr.x', title: 'gr.x', taps: [{ asked: 2, right: 1 }, { asked: 2, right: 2 }] }]);
    expect(insight([unit], []).taps).toEqual([]);
  });
});
