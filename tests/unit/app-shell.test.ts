import { beforeAll, describe, expect, test } from 'vitest';
import { hubHash, parseHash, tabFor, tabOf } from '../../src/app/router';
import { SessionRun, stepEvent } from '../../src/app/session';
import { clock } from '../../src/app/state';
import { content, type LexiconIndex } from '../../src/content';
import { resolveTokens } from '../../src/content/resolve';
import { tokens } from '../../src/content/text';
import type { ChoiceItem } from '../../src/content/types';
import { expectedAnswer } from '../../src/exercises/expected';
import { imageUrl } from '../../src/exercises/Picture';
import { checkStepId, plan, planContext, probeStepId, unitSessionSteps } from '../../src/planner';
import { T0, fixtureUnit } from './helpers/planner';
import type { SessionStep, Trial } from '../../src/planner/types';
import { fillName, glossInfo, segments } from '../../src/ui/segments';
import { fixtureUnit as unit } from './helpers/planner';

describe('hash router (ARC-01)', () => {
  test('routes, ids and fallbacks', () => {
    expect(parseHash('')).toEqual({ name: 'today' });
    expect(parseHash('#/')).toEqual({ name: 'today' });
    expect(parseHash('#/session')).toEqual({ name: 'session' });
    expect(parseHash('#/unit/L0-U01')).toEqual({ name: 'unit', id: 'L0-U01' });
    expect(parseHash('#/story/ep.L0-U01')).toEqual({ name: 'episode', id: 'ep.L0-U01' });
    expect(parseHash('#/dialogue/dlg.L0-U01.terminal')).toEqual({ name: 'dialogue', id: 'dlg.L0-U01.terminal' });
    expect(parseHash('#/me/time')).toEqual({ name: 'me', sub: 'time' });
    // S33: Practice holds the episodes, the conversations, the notebook and the weekly log; old links still land.
    expect(parseHash('#/practice')).toEqual({ name: 'practice' });
    expect(parseHash('#/practice/notebook')).toEqual({ name: 'practice', sub: 'notebook' });
    expect(parseHash('#/story')).toEqual({ name: 'practice' });
    expect(parseHash('#/me/notebook')).toEqual({ name: 'practice', sub: 'notebook' });
    expect(parseHash('#/me/log')).toEqual({ name: 'practice', sub: 'log' });
    expect(tabOf(parseHash('#/practice/log'))).toBe('practice');
    expect(tabOf(parseHash('#/story/ep.L0-U01'))).toBe('practice');
    expect(parseHash('#/restore')).toEqual({ name: 'restore' });
    expect(parseHash('#/credits')).toEqual({ name: 'page', page: 'credits' });
    expect(parseHash('#/plan?fresh=week')).toEqual({ name: 'page', page: 'plan' });
    expect(parseHash('#/welcome')).toEqual({ name: 'welcome' });
    expect(tabOf(parseHash('#/welcome'))).toBeNull();
    expect(tabOf(parseHash('#/settings'))).toBe('me');
    expect(parseHash('#/nonsense')).toEqual({ name: 'today' });
    expect(tabOf(parseHash('#/unit/L0-U01'))).toBe('path');
    // The pack for a conversation with a person belongs to its unit, so it keeps the Path tab.
    expect(parseHash('#/person/L1-U05')).toEqual({ name: 'person', id: 'L1-U05' });
    expect(parseHash('#/person')).toEqual({ name: 'path' });
    expect(tabOf(parseHash('#/person/L1-U05'))).toBe('path');
    expect(tabOf(parseHash('#/session'))).toBeNull();
  });

  test('a deep page keeps the tab it was opened from, and Back leads to the last hub', () => {
    expect(hubHash('#/me')).toBe('#/me');
    expect(hubHash('#/unit/L0-U01')).toBe('#/unit/L0-U01');
    expect(hubHash('#/session')).toBe('#/session');
    expect(hubHash('')).toBe('#/');
    expect(hubHash('#/credits')).toBeNull();
    expect(hubHash('#/story/ep.L0-U01')).toBeNull();
    expect(hubHash('#/dialogue/dlg.L0-U01.terminal')).toBeNull();
    expect(tabFor(parseHash('#/credits'), '#/path')).toBe('path');
    expect(tabFor(parseHash('#/plan'), '#/me')).toBe('me');
    expect(tabFor(parseHash('#/dialogue/dlg.L0-U01.terminal'), '#/unit/L0-U01')).toBe('path');
    expect(tabFor(parseHash('#/credits'), '#/session')).toBeNull();
    expect(tabFor(parseHash('#/today'), '#/me')).toBe('today');
  });
});

describe('step events follow the planner conventions', () => {
  test('unit, check, probe, re-encounter and listening steps; none for reviews and close', () => {
    const steps = unitSessionSteps(unit, 1, { events: [], completedSteps: [], units: [unit], seed: 's' });
    const first = steps[0] as SessionStep;
    expect(stepEvent(first, true, 1234.6)).toMatchObject({ type: 'step', unit: unit.id, n: 1, context: 'unit', completed: true, ms: 1235 });
    const check: SessionStep = { type: 'check', unit: unit.id, items: [], free: [], dialogue: 'd', placeout: false };
    expect(stepEvent(check, true, 0)).toMatchObject({ activity: checkStepId(unit.id), context: 'check' });
    expect(stepEvent({ ...check, placeout: true }, true, 0)).toBeNull();
    expect(stepEvent({ type: 'probe', probe: { kind: 'episode', ref: 'ep.x', unit: unit.id }, trials: [] }, true, 0))
      .toMatchObject({ activity: probeStepId('ep.x'), context: 'probe' });
    expect(stepEvent({ type: 'reencounter', re: { kind: 'grammar', ref: 'gr.x', unit: unit.id, stage: 1 }, items: [] }, true, 0))
      .toMatchObject({ activity: 'gr.x', kind: 'grammar', strand: 'language', context: 'reencounter' });
    expect(stepEvent({ type: 'review', trials: [] }, true, 0)).toBeNull();
    expect(stepEvent({ type: 'close', lastOfUnit: false }, true, 0)).toBeNull();
  });
});

describe('Spanish text segments and glosses (APP-07)', () => {
  let index: LexiconIndex;
  beforeAll(async () => {
    index = await content.lexicon();
  });

  test('tokens keep the resolver indexes and {name} is a slot', () => {
    const text = '¡Hola, {name}! ¿Cómo está?';
    const segs = segments(text);
    expect(segs.filter((s) => s.kind === 'token').map((s) => (s.kind === 'token' ? s.text.toLowerCase() : ''))).toEqual(tokens(text));
    expect(segs.some((s) => s.kind === 'slot' && s.name === 'name')).toBe(true);
    expect(segs.map((s) => (s.kind === 'slot' ? '{name}' : s.text)).join('')).toBe(text);
    expect(fillName(text, 'Sam')).toBe('¡Hola, Sam! ¿Cómo está?');
  });

  test('a gloss names the form, its lemma and tags; chunks and names', () => {
    const res = resolveTokens('Me llamo Lupe. Soy yo.', index, 'L0-U01', {});
    const soy = res.find((r) => r.token === 'soy');
    expect(soy && glossInfo(soy, 'Soy', index)).toMatchObject({ head: 'Soy', id: 'lx.ser' });
    const me = res.find((r) => r.token === 'me');
    expect(me && glossInfo(me, 'Me', index)).toMatchObject({ head: 'Me llamo...', id: 'ch.me-llamo' });
    const lupe = res.find((r) => r.token === 'lupe');
    expect(lupe && glossInfo(lupe, 'Lupe', index).gloss).toBe('name');
  });
});

describe('debug hook answers and images', () => {
  test('expected answers by item and trial kind', () => {
    const choice: ChoiceItem = { id: 'it.c', type: 'choice', skill: 'reading', explain_en: 'x', options: ['a', 'b'], answer: 1, targets: [] };
    const tr: Trial = { key: 'k', kind: 'item', family: 'it.c', format: 'recognition', graded: true, cards: [], targets: [], item: choice };
    expect(expectedAnswer(tr)).toEqual({ kind: 'option', index: 1 });
    const lx = unit.lexicon.find((l) => l.article) ?? unit.lexicon[0];
    if (!lx) throw new Error('fixture has no lexicon');
    const form: Trial = { key: 'f', kind: 'intro_form', family: lx.id, format: 'recall', graded: true, cards: [], targets: [lx.id], lexeme: lx };
    expect(expectedAnswer(form)).toEqual({ kind: 'text', text: lx.article ? `${lx.article} ${lx.es}` : lx.es });
    expect(expectedAnswer({ ...form, kind: 'intro_meaning_audio' })).toEqual({ kind: 'text', text: lx.gloss_en });
  });

  test('OpenMoji images resolve under the base', () => {
    expect(imageUrl('openmoji:1f469', '/learn-spanish/')).toBe('/learn-spanish/img/openmoji/1F469.svg');
    expect(imageUrl('https://example.org/x.svg', '/learn-spanish/')).toBeNull();
  });
});

describe('leaving and resuming a session (S32)', () => {
  test('a step keeps its queue and the trial on screen, and paused time is not counted', () => {
    const ctx = planContext({ now: T0, events: [], units: [fixtureUnit] });
    const run = new SessionRun(plan(ctx.input, ctx), ctx, 's1', T0);
    const step = run.session.steps.find((s) => s.type === 'unit' && run.queue(s) !== null);
    expect(step).toBeDefined();
    const q = run.queue(step as NonNullable<typeof step>);
    expect(run.queue(step as NonNullable<typeof step>)).toBe(q);
    const first = q?.next() ?? null;
    expect(first).not.toBeNull();
    if (q && first) run.holdTrial(q, first);
    run.pause();
    expect(run.paused.value).toBe(true);
    run.resume();
    expect(q && run.trialOnScreen(q)).toBe(first);
    if (q) run.holdTrial(q, null);
    expect(q && run.trialOnScreen(q)).toBeUndefined();
  });

  test('a trial answered before leaving is recorded on resume, not asked again', () => {
    const ctx = planContext({ now: T0, events: [], units: [fixtureUnit] });
    const run = new SessionRun(plan(ctx.input, ctx), ctx, 's2', T0);
    const step = run.session.steps.find((s) => s.type === 'unit' && run.queue(s) !== null);
    const q = run.queue(step as NonNullable<typeof step>);
    if (!q) throw new Error('no queue');
    const first = q.next();
    if (!first) throw new Error('no trial');
    run.holdTrial(q, first);
    run.settleTrial(q, { correct: true, firstAttempt: true });
    expect(run.trialOnScreen(q)).toBeUndefined();
    expect(run.families).toContain(first.family);
    // Recorded once: a second resume does not record it again.
    expect(run.trialOnScreen(q)).toBeUndefined();
    expect(run.families.filter((f) => f === first.family).length).toBe(1);
  });

  test('time away while the stop inside a step is on offer is taken out once (S80)', async () => {
    const MIN = 60_000;
    const t0 = clock.now();
    const ctx = planContext({ now: t0, events: [], units: [fixtureUnit] });
    const run = new SessionRun(plan(ctx.input, ctx), ctx, 's4', t0);
    run.index.value = run.session.steps.findIndex((s) => s.type === 'unit');
    const written: { type: string; ms?: number }[] = [];
    (run as unknown as { write: (e: { type: string; ms?: number }) => Promise<null> }).write = (e) => { written.push(e); return Promise.resolve(null); };
    // 13 minutes into the step the stop is offered; the learner leaves for 20 minutes, comes back, and goes on a minute later.
    clock.advance(13 * MIN);
    run.restAt = clock.now();
    run.rest.value = true;
    run.pause();
    clock.advance(20 * MIN);
    run.resume();
    clock.advance(MIN);
    run.goOn();
    clock.advance(3 * MIN);
    await run.finishStep(true);
    await run.end(true);
    clock.advance(-37 * MIN);
    // The app clock runs on real time under its offset: allow the milliseconds the test itself takes.
    const near = (ms: number | undefined) => Math.abs((ms ?? 0) - 16 * MIN) < 1000;
    expect(near(written.find((e) => e.type === 'step')?.ms)).toBe(true);
    expect(near(written.find((e) => e.type === 'session_end')?.ms)).toBe(true);
  });

  test('per-step state is kept for the run and made once', () => {
    const ctx = planContext({ now: T0, events: [], units: [fixtureUnit] });
    const run = new SessionRun(plan(ctx.input, ctx), ctx, 's3', T0);
    const step = run.session.steps[0] as NonNullable<(typeof run.session.steps)[0]>;
    let made = 0;
    const a = run.keep(step, 'x', () => ({ n: ++made }));
    a.n = 5;
    expect(run.keep(step, 'x', () => ({ n: ++made })).n).toBe(5);
    expect(made).toBe(1);
  });
});
