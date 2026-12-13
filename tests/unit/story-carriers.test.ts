import { beforeAll, describe, expect, test } from 'vitest';
import { content } from '../../src/content';
import type { Unit } from '../../src/content/types';
import { DialogueEngine, modelExchange, runSummary } from '../../src/dialogue';
import { addCarriersStep, carrierCards, carrierTrials, predictionEvent, recentCarriers, unintroduced } from '../../src/planner/carriers';
import { planContext } from '../../src/planner/context';
import { newLexemes, wordsQueue } from '../../src/planner/intro';
import { plan } from '../../src/planner/plan';
import type { SessionStep, Trial } from '../../src/planner/types';
import { catalogue } from '../../src/scheduler/cards';
import { computeUnlocks } from '../../src/scheduler/unlocks';
import type { AppEvent } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { DAY, HOUR, T0, fixtureUnit, graded, introduce, sessionStart } from './helpers/planner';

const ep = fixtureUnit.episode;
const wrong = (ts: number) => stamp(predictionEvent(ep, (ep.prediction.answer + 1) % ep.prediction.options.length), ts);

describe('prediction carriers (GAM-11)', () => {
  test('a guess writes correct and the carriers; only wrong guesses in the last 24 hours count', () => {
    expect(predictionEvent(ep, ep.prediction.answer)).toMatchObject({ type: 'prediction', correct: true, carriers: ['lx.senora'] });
    const right = stamp(predictionEvent(ep, ep.prediction.answer), T0);
    const evs = [right, wrong(T0 + HOUR)];
    expect(recentCarriers([right], T0 + 2 * HOUR)).toEqual([]);
    expect(recentCarriers(evs, T0 + 2 * HOUR)).toEqual(['lx.senora']);
    expect(recentCarriers(evs, T0 + HOUR + 25 * HOUR)).toEqual([]);
  });

  test('carrier cards: an existing, unlocked recognition card per carrier; none before the introduction', () => {
    const before: AppEvent[] = [wrong(T0)];
    const ctx0 = planContext({ now: T0 + HOUR, events: before, units: [fixtureUnit] });
    expect(carrierCards(['lx.senora'], ctx0)).toEqual([]);
    expect(unintroduced(['lx.senora'], ctx0.unlocks)).toEqual(['lx.senora']);
    const evs = [...before, introduce(['lx.senora'], T0 + 60_000), graded(['lx.senora:audio_meaning'], 3, T0 + 120_000)];
    const ctx = planContext({ now: T0 + HOUR, events: evs, units: [fixtureUnit] });
    expect(unintroduced(['lx.senora'], ctx.unlocks)).toEqual([]);
    const trials = carrierTrials(['lx.senora'], ctx, 'review');
    expect(trials.map((t) => [t.key, t.cards])).toEqual([['carrier:card:lx.senora:audio_meaning', ['lx.senora:audio_meaning']]]);
  });

  test('the echo of a session started within 24 hours holds the carriers, also in the first sessions', () => {
    const evs = [sessionStart(T0), wrong(T0 + 60_000), introduce(['lx.senora'], T0 + 120_000), graded(['lx.senora:audio_meaning'], 3, T0 + 180_000)];
    const soon = plan({ now: T0 + 5 * HOUR, events: evs, units: [fixtureUnit] });
    const echo = soon.steps.find((s) => s.type === 'echo');
    expect(echo?.type === 'echo' && echo.trials.map((t) => t.card)).toEqual(['lx.senora:audio_meaning']);
    const late = plan({ now: T0 + DAY + 2 * HOUR, events: evs, units: [fixtureUnit] });
    expect(late.steps.some((s) => s.type === 'echo')).toBe(false);
  });

  test('the end of this session: one carriers step before the close, once per episode', () => {
    const steps: SessionStep[] = [{ type: 'review', trials: [] }, { type: 'close', lastOfUnit: false }];
    expect(addCarriersStep(steps, ep.id, ['lx.senora'])).toBe(true);
    expect(addCarriersStep(steps, ep.id, ['lx.senora'])).toBe(false);
    expect(addCarriersStep(steps, 'ep.other', [])).toBe(false);
    expect(steps.map((s) => s.type)).toEqual(['review', 'carriers', 'close']);
  });

  test('a carrier not yet introduced gets one extra retrieval right after its introduction', () => {
    const lexemes = newLexemes(fixtureUnit, 1);
    const drain = (carriers?: Set<string>) => {
      const q = wordsQueue(lexemes, [], { unit: fixtureUnit.id, cat: catalogue([fixtureUnit]), unlocks: computeUnlocks([]), carriers });
      const out: Trial[] = [];
      for (let t = q.next(); t && out.length < 1000; t = q.next()) {
        out.push(t);
        q.record(t.key, { correct: true });
      }
      return out;
    };
    const plain = drain();
    const withCarrier = drain(new Set(['lx.senora']));
    const extra = withCarrier.filter((t) => t.key.startsWith('carrier:'));
    expect(extra.map((t) => [t.family, t.kind])).toEqual([['lx.senora', 'intro_recognition']]);
    expect(withCarrier.length).toBe(plain.length + 1);
    const present = withCarrier.findIndex((t) => t.kind === 'present' && t.family === 'lx.senora');
    expect(withCarrier.findIndex((t) => t.key === 'carrier:lx.senora')).toBeGreaterThan(present);
  });
});

describe('dialogue UI helpers', () => {
  let units: Map<string, Unit>;
  beforeAll(async () => {
    units = await content.loadAll();
  });

  test('every real dialogue plays to its end as a model exchange (pretask), with the learner name filled', () => {
    for (const u of units.values()) {
      for (const d of u.dialogues) {
        const m = modelExchange(d, 'Ana');
        expect(m.complete, d.id).toBe(true);
        expect(m.lines.some((l) => l.learner), d.id).toBe(true);
        expect(m.lines.some((l) => l.es.includes('{name}')), d.id).toBe(false);
      }
    }
  });

  test('the end summary names the conditions met and the support used (MOT-04)', () => {
    const d = (units.get('L0-U01') as Unit).dialogues[0];
    if (!d) throw new Error('no dialogue');
    const s = runSummary(d, ['greeted', 'gave_name'], 'cued', false);
    expect(s.done).toEqual([d.success[0]?.text_en, d.success[1]?.text_en]);
    expect(s).toMatchObject({ levelKey: 'level_cued', success: false, spoken: false });
    expect(runSummary(d, d.success.map((c) => c.id), 'free', true)).toMatchObject({ levelKey: 'level_free', success: true, spoken: true });
  });

  test('"Show text" in a check run marks the run captioned; practice runs carry no captions field', () => {
    const d = (units.get('L0-U01') as Unit).dialogues[0];
    if (!d) throw new Error('no dialogue');
    const check = new DialogueEngine(d, { context: 'check', level: 'cued', captions: false });
    check.showText();
    check.leave();
    expect(check.events.find((e) => e.type === 'dialogue')).toMatchObject({ context: 'check', captions: true });
    const quiet = new DialogueEngine(d, { context: 'check', level: 'cued', captions: false });
    quiet.leave();
    expect(quiet.events.find((e) => e.type === 'dialogue')).toMatchObject({ captions: false });
    const task = new DialogueEngine(d, { context: 'task', level: 'scripted' });
    task.leave();
    expect(task.events.find((e) => e.type === 'dialogue')).not.toHaveProperty('captions');
    expect(task.lowestLevel).toBe('scripted');
    expect(task.runContext).toBe('task');
  });
});
