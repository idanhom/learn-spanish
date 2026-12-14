import { describe, expect, test } from 'vitest';
import { isUnseen } from '../../src/dialogue';
import { candoCounts, candoView, candoViews } from '../../src/progress/candos';
import { unitChecks } from '../../src/progress/checks';
import { categoryCounts, notebook } from '../../src/progress/notebook';
import { sessionSummary, strandTime, weeklyLog } from '../../src/progress/summary';
import type { AppEvent, EventInput } from '../../src/store/events';
import { review, stamp } from './helpers/logs';
import { DAY, HOUR, T0, completeSession, fixtureUnit, graded, sessionStart } from './helpers/planner';

const unit = fixtureUnit;
const [cd1, cd2] = unit.cando as [typeof unit.cando[0], typeof unit.cando[0]];
const ALL = ['greeted', 'gave_name', 'got_name'];

function run(ts: number, o: Partial<Extract<EventInput, { type: 'dialogue' }>> = {}): AppEvent {
  return stamp({ type: 'dialogue', dialogue: 'dlg.L0-U01.check', context: 'check', startLevel: 'cued', lowestLevel: 'cued', met: ALL, completed: true, unseen: true, spoken: false, ...o }, ts);
}
const spokenFree = (ts: number, self: 'yes' | 'partly' | 'not_yet' = 'yes') =>
  stamp({ type: 'production', item: 'it.L0-U01.fr1', mode: 'spoken', self, rehearsal: false, free: true, mic: false }, ts);

describe('can-dos: first success and achieved (S15, MOT-19, ASM-12)', () => {
  test('one pass is first success; a second day with a spoken free response makes it achieved', () => {
    expect(candoView(cd1, unit, []).status).toBe('not_yet');
    const one = [run(T0)];
    expect(candoView(cd1, unit, one)).toMatchObject({ status: 'first_success', firstDay: one[0]?.day });
    // Same day twice: still one pass day.
    expect(candoView(cd1, unit, [...one, run(T0 + HOUR)]).status).toBe('first_success');
    // Two days, no spoken response: still first success.
    expect(candoView(cd1, unit, [...one, run(T0 + DAY)]).status).toBe('first_success');
    const two = [...one, spokenFree(T0 + DAY - 60_000 + DAY), run(T0 + 2 * DAY)];
    const v = candoView(cd1, unit, two);
    expect(v.status).toBe('achieved');
    expect(v.achievedDay).toBe(two[2]?.day);
  });

  test('seen content, a missed success condition or an incomplete run is no pass; self-ratings never verify', () => {
    const evs = [
      run(T0, { unseen: false }), run(T0 + DAY, { met: ['greeted'] }), run(T0 + 2 * DAY, { completed: false }),
      stamp({ type: 'selfrate', cando: cd1.id, score: 3 }, T0 + 3 * DAY),
      stamp({ type: 'mission', unit: unit.id, minutes: 10, partner: 'in_person', outcome: 'done' }, T0 + 3 * DAY + 1),
    ];
    const v = candoView(cd1, unit, evs);
    expect(v.status).toBe('not_yet');
    expect(v.selfRate).toBe(3);
  });

  test('a run done by tapping ready-made lines is no pass (mechanics "Can-dos": cued or free; S38)', () => {
    // The first try of a task starts with lines to pick from and is unseen: it showed as a first success.
    const scripted = run(T0, { context: 'task', startLevel: 'scripted', lowestLevel: 'scripted' });
    expect(candoView(cd1, unit, [scripted]).status).toBe('not_yet');
    // A run that started with keywords and stepped down to the lines on one turn is no pass either.
    expect(candoView(cd1, unit, [run(T0, { startLevel: 'cued', lowestLevel: 'scripted' })]).status).toBe('not_yet');
    // Keywords or no hints, never the lines: a pass.
    expect(candoView(cd1, unit, [run(T0 + DAY, { startLevel: 'cued', lowestLevel: 'cued' })]).status).toBe('first_success');
    expect(candoView(cd1, unit, [run(T0 + DAY, { startLevel: 'free', lowestLevel: 'free' })]).status).toBe('first_success');
  });

  test('a check run that stepped down is practice, as its end screen says: no pass, and the retry still counts', () => {
    // What the engine writes when "Show hints" is tapped in a check that started without hints: the run turns into
    // practice (context rerun) and keeps its unseen mark. It counted as a pass while the screen said practice.
    const stepped = run(T0, { context: 'rerun', startLevel: 'free', lowestLevel: 'cued' });
    expect(candoView(cd1, unit, [stepped]).status).toBe('not_yet');
    // "Try it again without them": the stepped-down check has not used the content up, so the retry is a pass.
    expect(isUnseen([stepped], 'dlg.L0-U01.check')).toBe(true);
    expect(candoView(cd1, unit, [stepped, run(T0 + HOUR)]).status).toBe('first_success');
    // Real practice (Run it again, a task run, a rehearsal) still makes a conversation seen.
    expect(isUnseen([run(T0, { context: 'rerun', unseen: false })], 'dlg.L0-U01.check')).toBe(false);
    expect(isUnseen([run(T0, { context: 'task', unseen: true })], 'dlg.L0-U01.check')).toBe(false);
    expect(isUnseen([run(T0)], 'dlg.L0-U01.check')).toBe(true);
  });

  test('a can-do without its own task uses the unit check dialogue; spoken runs count as the free response', () => {
    const evs = [run(T0, { spoken: true }), run(T0 + DAY)];
    expect(candoView(cd2, unit, evs).status).toBe('achieved');
    expect(candoCounts(candoViews([unit], evs))).toEqual({ not_yet: 0, first_success: 0, achieved: 2 });
  });
});

describe('error notebook (ASM-21, APP-21)', () => {
  test('entries with their fix-card reviews; "just a typo" removes one', () => {
    const a = stamp({ type: 'error', category: 'article', wrong: 'el casa', corrected: 'la casa', source: 'app', ref: 'dlg.x#n1' }, T0);
    const b = stamp({ type: 'error', category: 'verb_person', wrong: 'yo es', corrected: 'yo soy', source: 'tutor', ref: 'manual' }, T0 + 1);
    const c = stamp({ type: 'error', category: 'article', wrong: 'el mano', corrected: 'la mano', source: 'self', ref: 'manual' }, T0 + 2);
    const evs = [a, b, c, stamp(review([`err.${a.id}:fix`], 3), T0 + DAY), stamp({ type: 'error_delete', error: b.id }, T0 + DAY + 1)];
    const nb = notebook(evs);
    expect(nb.map((e) => e.error.id)).toEqual([c.id, a.id]);
    expect(nb[1]).toMatchObject({ reviews: 1, lastCorrect: true });
    expect(categoryCounts(nb)).toEqual([['article', 2]]);
  });
});

describe('session summary, weekly log, time per strand, unit checks (MOT-20, ASM-15, ASM-30)', () => {
  const start = sessionStart(T0);
  const s = start.id;
  const inSession = (e: EventInput, ts: number) => stamp({ ...e, session: s } as EventInput, ts);
  const evs: AppEvent[] = [
    start,
    inSession({ type: 'exposure', items: ['lx.hola', 'lx.adios'], source: 'intro', ref: 'act.1' }, T0 + 1000),
    inSession(review(['lx.hola:audio_meaning'], 3), T0 + 2000),
    inSession(review(['lx.adios:audio_meaning'], 1), T0 + 3000),
    inSession(review(['lx.hola:text_meaning'], 3, { context: 'lesson' }), T0 + 3500),
    ...completeSession(unit, 1, T0 + 4000).map((e) => ({ ...e, session: s })),
    run(T0 + 400_000, { session: s }),
    inSession({ type: 'session_end', completed: true, ms: 12 * 60_000, trials: 2 }, T0 + 500_000),
    stamp({ type: 'input_log', minutes: 30, kind: 'podcast' }, T0 + DAY),
    graded(['lx.hola:text_meaning'], 3, T0 + 30 * DAY, { context: 'check', unit: unit.id }),
  ];

  test('the summary names the steps, new words, reviews and can-do progress of one session', () => {
    const sum = sessionSummary([unit], evs, s);
    expect(sum).toMatchObject({ completed: true, minutes: 12, reviews: 3, firstTry: 2, newItems: 2 });
    // Only reviews of earlier words count as reviews on the summary; lesson practice is in the answers.
    expect(sum).toMatchObject({ earlier: 2, earlierFirst: 1 });
    expect(sum?.steps.length).toBe(unit.activities.filter((a) => a.session === 1).length);
    expect(sum?.candos.map((c) => c.cando.id).sort()).toEqual([cd1.id, cd2.id]);
  });

  test('the weekly log groups sessions, active days and self-reported input by week', () => {
    const weeks = weeklyLog([unit], evs);
    expect(weeks[weeks.length - 1]).toMatchObject({ week: '2026-03-02', activeDays: 1, minutes: 12 });
    expect(weeks[weeks.length - 1]?.inputs.length).toBe(1);
    expect(weeks[weeks.length - 1]?.candos.length).toBe(2);
  });

  test('time per strand keeps app minutes and self-reported minutes apart', () => {
    const t = strandTime(evs);
    expect(t.find((x) => x.strand === 'input')?.selfMinutes).toBe(30);
    expect(t.reduce((a, x) => a + x.appMinutes, 0)).toBeGreaterThan(0);
  });

  test('unit checks show immediate accuracy and the delayed check as a placeholder until it runs', () => {
    const [v] = unitChecks([unit], evs);
    expect(v?.immediate).toEqual({ correct: 1, total: 1 });
    expect(v?.delayed).toBeNull();
    expect(v?.finished).toBe(false);
  });
});
