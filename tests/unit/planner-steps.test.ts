import { describe, expect, test } from 'vitest';
import { PLACEOUT_DAILY } from '../../src/config';
import type { Activity, Unit } from '../../src/content/types';
import {
  freshStartOffer, missingStrands, placeOutEvents, placeOutOffered, placeOutScore, placedOutCards, plan, planContext,
  checksOpen, probesDue, reencounterDoneEvents, reencountersDue, stageOf, strandBalance, unitDoneEvents, unitProgress, unitSessionSteps,
} from '../../src/planner';
import type { Trial } from '../../src/planner/types';
import type { AppEvent, Review, Step } from '../../src/store/events';
import { daysBetween, schedulingDay } from '../../src/core/day';
import { stamp } from './helpers/logs';
import { DAY, HOUR, T0, completeSession, completeUnit, fixtureUnit as unit, graded, introduce, sessionOf, sessionStart } from './helpers/planner';

const units = [unit];
const ctx = (events: AppEvent[] = []) => ({ events, completedSteps: events.filter((e): e is Step => e.type === 'step'), units, seed: 's' });

describe('activity kinds as session steps', () => {
  test('session 1 runs its activities in file order with the right runners and why lines', () => {
    const steps = unitSessionSteps(unit, 1, ctx());
    const acts = unit.activities.filter((a) => a.session === 1);
    expect(steps.map((s) => (s.type === 'unit' ? s.activity.id : ''))).toEqual(acts.map((a) => a.id));
    for (const s of steps) {
      if (s.type !== 'unit') continue;
      expect(s.run.kind).toBe(s.activity.kind);
      expect(s.why.open).toBe(true);
      expect(s.why.whyKey).toBe(`why.${s.activity.kind}`);
    }
    const words = steps.find((s) => s.type === 'unit' && s.run.kind === 'words');
    expect(words?.type === 'unit' && words.run.kind === 'words' && words.run.lexemes.every((l) => l.session === 1)).toBe(true);
    const task = steps.find((s) => s.type === 'unit' && s.run.kind === 'task');
    expect(task?.type === 'unit' && task.run.kind === 'task' && task.run.run).toBe('attempt');
  });

  test('a sound step shows its opening note once: a minimal-pair round opens with its own (S29)', () => {
    const sound = unit.activities.find((a) => a.kind === 'sound');
    if (!sound?.items?.length) throw new Error('fixture has no sound step');
    const pairs = sound.items.find((i) => i.type === 'minimal_pair');
    const other = { id: 'it.T.st', type: 'stress_tap', es: 'casa', syllables: ['ca', 'sa'], stressed: 0, explain_en: 'Words that end in a vowel stress the syllable before last.' };
    if (!pairs) throw new Error('fixture has no minimal-pair item');
    const withFirst = (first: unknown): Unit => ({ ...unit, activities: unit.activities.map((a) => (a.id === sound.id ? { ...a, items: [first, ...(a.items ?? [])] } : a)) }) as Unit;
    const run = (u: Unit) => {
      const s = unitSessionSteps(u, sound.session, { ...ctx(), units: [u] }).find((x) => x.type === 'unit' && x.run.kind === 'sound');
      if (s?.type !== 'unit' || s.run.kind !== 'sound') throw new Error('no sound step');
      return s.run;
    };
    // The round renders its own `explain_en` before the first trial, so the step adds none.
    expect(run(withFirst(pairs)).note).toBeUndefined();
    // Another first item (stress, sound match) does not show its note itself: the step does.
    expect(run(withFirst(other)).note).toBe(other.explain_en);
  });

  test('the anchor repeat, fluency round 2 in a new order, grammar collapsible after first showing', () => {
    const s3 = unitSessionSteps(unit, sessionOf(unit, 'task', 1), ctx());
    const task = s3.find((s) => s.type === 'unit' && s.run.kind === 'task');
    expect(task?.type === 'unit' && task.run.kind === 'task' && task.run.run).toBe('repeat');
    const s2 = unitSessionSteps(unit, sessionOf(unit, 'fluency'), ctx());
    const flu = s2.find((s) => s.type === 'unit' && s.run.kind === 'fluency');
    if (flu?.type !== 'unit' || flu.run.kind !== 'fluency') throw new Error('no fluency step');
    expect(flu.run.rounds[1].map((i) => i.id)).not.toEqual(flu.run.rounds[0].map((i) => i.id));
    const g = (events: AppEvent[]) => unitSessionSteps(unit, sessionOf(unit, 'grammar'), ctx(events)).find((s) => s.type === 'unit' && s.run.kind === 'grammar');
    const before = g([]);
    expect(before?.type === 'unit' && before.run.kind === 'grammar' && before.run.collapsible).toBe(false);
    const after = g(completeSession(unit, sessionOf(unit, 'grammar'), T0));
    expect(after?.type === 'unit' && after.run.kind === 'grammar' && after.run.collapsible).toBe(true);
  });

  test('pretask, focus and replay (fields added after the first build)', () => {
    const extra: Activity[] = [
      { id: 'act.x.pre', kind: 'pretask', session: 1, strand: 'input', minutes: 2, dialogue: 'dlg.L0-U01.greet' },
      { id: 'act.x.focus', kind: 'focus', session: 1, strand: 'language', minutes: 2, items: [] },
      { id: 'act.x.replay', kind: 'replay', session: 1, strand: 'input', minutes: 2, scenes: ['s2'] },
    ];
    const u: Unit = { ...unit, activities: [...unit.activities.filter((a) => a.session !== 1), ...extra] };
    const turn = stamp({ type: 'turn', dialogue: 'dlg.L0-U01.greet', node: 'n4', level: 'scripted', input: 'typed', intent: 'unclear', attempt: 1 }, T0);
    const steps = unitSessionSteps(u, 1, ctx([turn]));
    const runs = steps.map((s) => (s.type === 'unit' ? s.run : null));
    expect(runs[0]).toMatchObject({ kind: 'pretask', captions: true, dialogue: { id: 'dlg.L0-U01.greet' } });
    expect(runs[1]).toMatchObject({ kind: 'focus', missed: [{ node: 'n4', model_es: 'Me llamo {name}.' }] });
    expect(runs[2]).toMatchObject({ kind: 'replay', captions: true, scenes: [{ id: 's2' }] });
  });
});

describe('marking a unit done for a browser run (the debug hook, skill feedback 148)', () => {
  test('unitDoneEvents closes the sessions and the unit check, so a later unit can be reached', () => {
    const second = { ...unit, id: 'L0-U02', activities: unit.activities.map((a) => ({ ...a, id: a.id.replace('L0-U01', 'L0-U02') })) } as Unit;
    const two = [unit, second];
    const stampAll = (evs: ReturnType<typeof unitDoneEvents>) => evs.map((e, i) => stamp(e, T0 + i * 1000)) as Step[];
    // Sessions only: the check stays open and a standard session holds it instead of the next unit's lesson.
    const open = stampAll(unitDoneEvents(unit, { check: false }));
    expect(checksOpen(two, unitProgress(two, open)).map((u) => u.id)).toEqual([unit.id]);
    // With the check: nothing is open, and the next lesson is the second unit's first session.
    const done = stampAll(unitDoneEvents(unit));
    const p = unitProgress(two, done);
    expect(checksOpen(two, p)).toEqual([]);
    expect(p.get(unit.id)?.checkDay).toBeDefined();
    const s = plan({ now: T0 + DAY, events: done, units: two });
    expect(s.steps.some((x) => x.type === 'check')).toBe(false);
    expect(s.steps.find((x) => x.type === 'unit')).toMatchObject({ unit: 'L0-U02', n: 1 });
    // Chosen sessions only.
    expect(unitDoneEvents(unit, { sessions: [1], check: false }).every((e) => e.type === 'step' && e.n === 1)).toBe(true);
  });

  test('reencounterDoneEvents, written 21 days or more later, leaves no old replay in front of the next unit', () => {
    const done = unitDoneEvents(unit).map((e, i) => stamp(e, T0 + i * 1000)) as Step[];
    const later = T0 + 22 * DAY;
    expect(reencountersDue(units, done, new Date(later).toISOString().slice(0, 10)).length).toBeGreaterThan(0);
    const seen = reencounterDoneEvents(unit).map((e, i) => stamp(e, later + i * 1000)) as Step[];
    expect(seen.length).toBeGreaterThan(0);
    const s = plan({ now: later + DAY, events: [...done, ...seen], units });
    expect(s.steps.some((x) => x.type === 'reencounter')).toBe(false);
  });
});

describe('re-encounters and delayed checks (MEM-12, GAM-16, ASM-30)', () => {
  const done = completeSession(unit, 1, T0);
  const steps = done.filter((e): e is Step => e.type === 'step');
  const day = (n: number) => new Date(T0 + n * DAY).toISOString().slice(0, 10);

  test('windows start at +1, +5 and +21 days', () => {
    expect([0, 1, 4, 5, 20, 21, 40].map(stageOf)).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });

  test('a completed episode and dialogue come back at +1, then not again in that window', () => {
    const d1 = reencountersDue(units, steps, day(1));
    expect(d1.map((r) => r.kind).sort()).toEqual(['dialogue', 'episode']);
    const re: Step = stamp({ type: 'step', unit: unit.id, activity: 'ep.L0-U01', kind: 'episode', strand: 'input', ms: 1, completed: true, context: 'reencounter' }, T0 + DAY) as Step;
    expect(reencountersDue(units, [...steps, re], day(2)).map((r) => r.kind)).toEqual(['dialogue']);
    expect(reencountersDue(units, [...steps, re], day(5)).find((r) => r.kind === 'episode')?.stage).toBe(2);
  });

  test('episode check 24 hours after the episode; unit probe 21 to 35 days after the last session', () => {
    const p = unitProgress(units, steps);
    expect(probesDue(units, steps, p, T0 + 23 * HOUR, day(0))).toEqual([]);
    expect(probesDue(units, steps, p, T0 + 25 * HOUR, day(1))).toEqual([{ kind: 'episode', ref: 'ep.L0-U01', unit: unit.id }]);
    const all = completeUnit(unit, T0 + 2 * DAY).filter((e): e is Step => e.type === 'step');
    const pa = unitProgress(units, all);
    const kinds = (n: number) => probesDue(units, all, pa, T0 + n * DAY, day(n)).map((x) => x.kind);
    expect(kinds(20)).not.toContain('unit');
    expect(kinds(23)).toContain('unit');
    expect(kinds(38)).not.toContain('unit');
  });
});

describe('place-out (APP-18 with S15)', () => {
  const reviews = (correct: number): Review[] => unit.check.items.map((it, i) => stamp({
    type: 'review', item: it.id, unit: unit.id, targets: it.targets ?? [], cards: [], rating: i < correct ? 3 : 1, ms: 1, format: 'recall',
    skill: 'reading', attempts: 1, hinted: false, check: 'exact', rate: 1, captions: false, context: 'placeout',
  }, T0 + i) as Review);

  test('offered before session 1 only; passes at 90% first-attempt accuracy', () => {
    expect(placeOutOffered(unit, unitProgress(units, []).get(unit.id))).toBe(true);
    const started = completeSession(unit, 1, T0).filter((e): e is Step => e.type === 'step');
    expect(placeOutOffered(unit, unitProgress(units, started).get(unit.id))).toBe(false);
    const n = unit.check.items.length;
    expect(placeOutScore(unit, reviews(n)).pass).toBe(true);
    expect(placeOutScore(unit, reviews(n - 1)).pass).toBe(false);
  });

  test('a pass places every session out and marks lexemes met, with its recognition cards back a few a day (S46)', () => {
    const events = placeOutEvents(unit).map((e, i) => stamp(e, T0 + i));
    const p = unitProgress(units, events.filter((e): e is Step => e.type === 'step')).get(unit.id);
    expect(p?.placedOut).toBe(true);
    expect(p?.completed.size).toBe(unit.sessions.length);
    const cards = placedOutCards(units, events, T0 + HOUR);
    expect(cards.size).toBe(unit.lexicon.length * 2);
    const days = new Set([...cards.values()].map((c) => daysBetween(schedulingDay(T0), schedulingDay(c.due.getTime()))));
    expect(Math.min(...days)).toBe(0);
    expect(days.size).toBe(Math.ceil((unit.lexicon.length * 2) / PLACEOUT_DAILY));
    const s = plan({ now: T0 + 2 * HOUR, events: [...events, ...[0, 1, 2].map((i) => sessionStart(T0 - DAY + i))], units, size: 'short' });
    expect(s.steps[0]?.type).toBe('review');
  });
});

describe('fresh start, strands, confusions', () => {
  test('MOT-09: first open of a week, of a month, and after 7 days away', () => {
    const at = (d: Date) => sessionStart(d.getTime());
    expect(freshStartOffer([], T0)).toBeNull();
    expect(freshStartOffer([at(new Date(2026, 2, 2, 9))], T0 + DAY)).toBeNull();
    expect(freshStartOffer([at(new Date(2026, 2, 6, 9))], new Date(2026, 2, 9, 9).getTime())).toBe('week');
    expect(freshStartOffer([at(new Date(2026, 2, 30, 9))], new Date(2026, 3, 1, 9).getTime())).toBe('month');
    expect(freshStartOffer([at(new Date(2026, 2, 2, 9))], new Date(2026, 2, 10, 9).getTime())).toBe('gap');
  });

  test('SLA-01 and S18: strand shares; MTH-27: one strand only for 7 days proposes the rest', () => {
    const steps = Array.from({ length: 8 }, (_, d) => stamp({ type: 'step', activity: 'review', kind: 'review', strand: 'language', ms: 600_000, completed: true, context: 'review' }, T0 + d * DAY));
    expect(strandBalance(steps).over).toEqual(['language']);
    expect(missingStrands(steps, T0 + 7 * DAY)).toEqual(['input', 'output', 'fluency']);
    const mixed = [...steps, stamp({ type: 'input_log', minutes: 20, kind: 'podcast' }, T0 + 6 * DAY)];
    expect(missingStrands(mixed, T0 + 7 * DAY)).toEqual([]);
    expect(strandBalance(mixed).minutes.input).toBe(20);
  });

  test('VOC-13: a pair confused twice is never in one session queue, and one contrast trial is added', () => {
    const t = T0 - 5 * DAY;
    const events = [
      ...[0, 1, 2].map((i) => sessionStart(t + i)), introduce(['lx.senor', 'lx.senora'], t),
      graded(['lx.senor:audio_meaning'], 3, t + 1000), graded(['lx.senora:audio_meaning'], 3, t + 2000),
      graded(['lx.senora:text_meaning'], 1, t + 3000, { targets: ['lx.senora'], confusedWith: 'lx.senor' }),
      graded(['lx.senora:text_meaning'], 1, T0 - DAY - 2 * HOUR, { targets: ['lx.senora'], confusedWith: 'lx.senor' }),
    ];
    const s = plan({ now: T0, events, units });
    const trials = s.steps.flatMap((x) => ('trials' in x ? x.trials : [])) as Trial[];
    const fams = new Set(trials.map((x) => x.family));
    expect(fams.has('lx.senor') && fams.has('lx.senora')).toBe(false);
    expect(trials.filter((x) => x.kind === 'contrast')).toHaveLength(1);
    expect(planContext({ now: T0, events, units }).h.confusedPairs).toEqual([['lx.senor', 'lx.senora']]);
  });
});
