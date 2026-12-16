/**
 * Errand steps (decisions S42 to S44): the conversation of a unit's errand step starts with the partner's text
 * hidden in every run, carries a card of glossed words, is listed for redoing once it has been run, and is never
 * scheduled as a re-encounter. The anchor task may name an errand family too and keeps all of its own behaviour.
 * The unit here is the fixture with a small errand step added inline, under ids of its own.
 */
import { describe, expect, test } from 'vitest';
import { spanishStrings, voicedStrings } from '../../src/audio/keys';
import { glossesFor } from '../../src/content/resolve';
import { tokens } from '../../src/content/text';
import type { Activity, Dialogue, Unit } from '../../src/content/types';
import { DialogueEngine, cardWords, conversationsToRedo, errandOf, errandsToRedo, runCaptions, runSetup } from '../../src/dialogue';
import { reencounterDoneEvents, reencountersDue, unitSessionSteps } from '../../src/planner';
import type { AppEvent, Step } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { DAY, T0, completeSession, fixtureUnit } from './helpers/planner';

const LAST = Math.max(...fixtureUnit.sessions.map((s) => s.n));
const ANCHOR = fixtureUnit.anchor_task.dialogue;
const CHECK = fixtureUnit.check.cando_task;

const shop: Dialogue = {
  id: 'dlg.T.errand', kind: 'info_gap', two_way: true, title_en: 'Where is the black pepper?',
  goal_en: 'Find out which aisle the black pepper is in.', setup_en: 'The aisle is only in what the worker says.',
  success: [{ id: 'aisle', text_en: 'You say the right aisle back' }], partner: 'guest_f', start: 'n1',
  card: [{ es: 'la pimienta negra', gloss_en: 'black pepper' }, { es: 'la sal', gloss_en: 'salt', image: 'openmoji:1F9C2' }],
  nodes: [
    { id: 'n1', speaker: 'guest_f', es: 'Buenas tardes.', en: 'Good afternoon.', register: 'usted', next: 'n2' },
    {
      id: 'n2', learner: true, register: 'usted', expect: [{ intent: 'ask', patterns: ['donde esta'], next: 'n3' }],
      support: { scripted: ['Disculpe, ¿dónde está la pimienta negra?'], cued: ['dónde está'] },
      model_es: 'Disculpe, ¿dónde está la pimienta negra?', on_unclear: 'r2',
    },
    { id: 'r2', speaker: 'guest_f', es: '¿Perdón?', en: 'Sorry?', negotiation: 'clarification', next: 'n2' },
    { id: 'n3', speaker: 'guest_f', es: 'Está en el pasillo siete.', en: 'It is in aisle seven.', register: 'usted', next: 'n4' },
    {
      id: 'n4', learner: true, register: 'usted',
      expect: [{ intent: 'right', patterns: ['pasillo siete'], sets: ['aisle'], next: 'n5' }, { intent: 'wrong', patterns: ['pasillo seis'], next: 'r4' }],
      support: { scripted: ['¿En el pasillo siete?', '¿En el pasillo seis?'], cued: ['pasillo'] }, model_es: '¿En el pasillo siete?', on_unclear: 'r4',
    },
    { id: 'r4', speaker: 'guest_f', es: 'No. El siete. Pasillo siete.', en: 'No. Seven. Aisle seven.', negotiation: 'confirmation', next: 'n4' },
    { id: 'n5', speaker: 'guest_f', es: 'Sí, el siete.', en: 'Yes, seven.', register: 'usted', end: true },
  ],
};

const EAR: Activity = { id: 'act.T.errand-ear', kind: 'pretask', session: LAST, strand: 'input', minutes: 2, errand: 'shops', items: [] };
const TALK: Activity = { id: 'act.T.errand', kind: 'task', session: LAST, strand: 'output', minutes: 3, errand: 'shops', dialogue: shop.id };

/** The fixture with an errand step in its last session; its anchor task names a family too, as L1-U07's does. */
const unit: Unit = {
  ...fixtureUnit,
  activities: [...fixtureUnit.activities.map((a) => (a.kind === 'task' && a.dialogue === ANCHOR ? { ...a, errand: 'transport' as const } : a)), EAR, TALK],
  dialogues: [...fixtureUnit.dialogues, shop],
};
const units = [unit];

const ran = (dialogue: string, context: 'task' | 'check' | 'rerun', ts: number): AppEvent => stamp({
  type: 'dialogue', dialogue, context, startLevel: 'scripted', lowestLevel: 'scripted', met: [], completed: true, unseen: true, spoken: false,
}, ts);

describe('which conversation is an errand (S42)', () => {
  test('the dialogue of a task step tagged with a family, never the anchor task', () => {
    expect(errandOf(unit, shop.id)).toBe('shops');
    expect(errandOf(unit, ANCHOR)).toBeUndefined();
    expect(errandOf(unit, CHECK)).toBeUndefined();
    expect(errandOf(fixtureUnit, ANCHOR)).toBeUndefined();
  });

  test('the step run carries the family for the errand conversation only', () => {
    const steps = unitSessionSteps(unit, LAST, { events: [], completedSteps: [], units, seed: 's' });
    const runOf = (id: string) => {
      const s = steps.find((x) => x.type === 'unit' && x.activity.id === id);
      if (s?.type !== 'unit') throw new Error(`no step ${id}`);
      return s.run;
    };
    expect(runOf(TALK.id)).toMatchObject({ kind: 'task', run: 'run', errand: 'shops', dialogue: { id: shop.id } });
    const anchor = steps.find((x) => x.type === 'unit' && x.run.kind === 'task' && x.activity.dialogue === ANCHOR);
    expect(anchor?.type === 'unit' && 'errand' in anchor.run).toBe(false);
    // The by-ear part is a pretask without a dialogue: its items run as they are.
    expect(runOf(EAR.id)).toMatchObject({ kind: 'pretask', items: [] });
    expect('dialogue' in runOf(EAR.id)).toBe(false);
  });

  test('the card of a conversation, in file order; none without the field', () => {
    expect(cardWords(shop).map((w) => w.es)).toEqual(['la pimienta negra', 'la sal']);
    const anchor = unit.dialogues.find((d) => d.id === ANCHOR);
    if (!anchor) throw new Error('fixture has no anchor dialogue');
    expect(cardWords(anchor)).toEqual([]);
  });
});

describe('the errand step of the fixture unit (the skill\'s worked example)', () => {
  const step = fixtureUnit.activities.filter((a) => a.errand !== undefined && a.dialogue !== ANCHOR);
  const talk = step.find((a) => a.kind === 'task');
  const key = fixtureUnit.dialogues.find((d) => d.id === talk?.dialogue);

  test('two activities of the last session with one family: by ear, then the conversation with its card', () => {
    expect(step.map((a) => a.kind)).toEqual(['pretask', 'task']);
    expect(new Set(step.map((a) => a.errand)).size).toBe(1);
    expect(step.every((a) => a.session === LAST)).toBe(true);
    if (!talk?.dialogue || !key) throw new Error('fixture has no errand conversation');
    expect(errandOf(fixtureUnit, talk.dialogue)).toBe(talk.errand);
    expect(cardWords(key).length).toBeGreaterThan(0);
    expect(runSetup(fixtureUnit, talk.dialogue, 'task', [])).toMatchObject({ captions: false, errand: talk.errand });
    const word = tokens(cardWords(key)[0]?.es ?? '').pop() ?? '';
    expect(glossesFor(fixtureUnit, { dialogue: key.id })[word]).toBe(cardWords(key)[0]?.gloss_en);
  });

  test('it is planned as steps, comes back once as a re-encounter, and is listed once run', () => {
    if (!talk?.dialogue || !key) throw new Error('fixture has no errand conversation');
    const runs = unitSessionSteps(fixtureUnit, LAST, { events: [], completedSteps: [], units: [fixtureUnit], seed: 's' }).flatMap((s) => (s.type === 'unit' && s.activity.errand ? [s.run] : []));
    expect(runs.find((r) => r.kind === 'pretask')).toMatchObject({ kind: 'pretask', items: step[0]?.items ?? [] });
    expect(runs.find((r) => r.kind === 'task' && r.run === 'run')).toMatchObject({ errand: talk.errand, dialogue: { id: key.id } });
    const done = completeSession(fixtureUnit, LAST, T0).filter((e): e is Step => e.type === 'step');
    const refs = reencountersDue([fixtureUnit], done, new Date(T0 + DAY).toISOString().slice(0, 10)).map((r) => r.ref);
    expect(refs).toContain(ANCHOR);
    expect(refs).toContain(key.id);
    expect(errandsToRedo(fixtureUnit, [ran(key.id, 'task', T0)])).toEqual([{ id: key.id, text: key.title_en, unit: fixtureUnit.title, errand: talk.errand }]);
  });
});

describe('card words are shown, glossed and never voiced (S42; mirrors the skill validator)', () => {
  test('a card entry is a string of the unit, placed before its conversation, and gets no clip', () => {
    const all = spanishStrings(unit);
    const i = all.findIndex((s) => s.loc === `${unit.id} dialogue ${shop.id} card`);
    expect(all.slice(i, i + 3).map((s) => [s.text, s.role])).toEqual([['la pimienta negra', 'meta'], ['la sal', 'meta'], ['Buenas tardes.', 'listen']]);
    const voiced = voicedStrings(unit).map((s) => s.text);
    expect(voiced).not.toContain('la pimienta negra');
    expect(voiced).toContain('Está en el pasillo siete.');
  });

  test('inside its conversation every word of a card entry carries the entry\'s English', () => {
    const g = glossesFor(unit, { dialogue: shop.id });
    expect(g.pimienta).toBe('black pepper');
    expect(g.negra).toBe('black pepper');
    expect(g.sal).toBe('salt');
    // Outside the conversation the card covers nothing.
    expect(glossesFor(unit, { dialogue: ANCHOR }).pimienta).toBeUndefined();
    expect(glossesFor(unit).pimienta).toBeUndefined();
    // The unit's glosses and the conversation's own win over the card, in that order.
    const own: Unit = { ...unit, glosses: { sal: 'salt (unit)', negra: 'black (unit)' }, dialogues: unit.dialogues.map((d) => (d.id === shop.id ? { ...d, glosses: { Negra: 'black (conversation)' } } : d)) };
    expect(glossesFor(own, { dialogue: shop.id })).toMatchObject({ pimienta: 'black pepper', sal: 'salt (unit)', negra: 'black (conversation)' });
  });
});

describe('captions off in an errand conversation (S43)', () => {
  test('every run of an errand starts with the text hidden, "Run it again" included', () => {
    expect(runCaptions(undefined, false, true)).toBe(false);
    expect(runCaptions(undefined, true, true)).toBe(false);
    expect(runCaptions(true, true, true)).toBe(false);
    // Any other conversation keeps S13.
    expect(runCaptions(undefined, false, false)).toBe(true);
    expect(runCaptions(false, true, false)).toBe(true);
  });

  test('the setup of a run names the errand and turns captions off, in a lesson and in a redo', () => {
    expect(runSetup(unit, shop.id, 'task', [])).toMatchObject({ errand: 'shops', captions: false, level: 'scripted' });
    expect(runSetup(unit, shop.id, 'rerun', [ran(shop.id, 'task', T0)])).toMatchObject({ errand: 'shops', captions: false });
    const anchor = runSetup(unit, ANCHOR, 'task', []);
    expect(anchor.captions).toBe(true);
    expect(anchor.errand).toBeUndefined();
  });

  test('the run records whether "Show text" was used', () => {
    const play = (show: boolean) => {
      const e = new DialogueEngine(shop, { context: 'task', level: 'scripted', seed: 's', unseen: true, captions: false });
      if (show) e.showText();
      for (let i = 0; i < 20 && !e.done; i++) {
        const v = e.view();
        if (v.kind === 'partner') e.advance();
        else if (v.kind === 'turn') e.submit(v.node.model_es ?? '', 'choice');
      }
      const run = e.events.find((x) => x.type === 'dialogue');
      return run?.type === 'dialogue' ? run : undefined;
    };
    expect(play(false)).toMatchObject({ completed: true, met: ['aisle'], captions: false });
    expect(play(true)).toMatchObject({ completed: true, captions: true });
  });
});

describe('an errand conversation comes back once, with the same content (S44, decided with the owner 2026-12-16)', () => {
  const steps = completeSession(unit, LAST, T0).filter((e): e is Step => e.type === 'step');
  const day = (n: number) => new Date(T0 + n * DAY).toISOString().slice(0, 10);
  const replay = (ref: string, n: number): Step =>
    stamp({ type: 'step', unit: unit.id, activity: ref, kind: 'dialogue', strand: 'output', ms: 1, completed: true, context: 'reencounter' }, T0 + n * DAY) as Step;
  const due = (evs: readonly Step[], n: number) => reencountersDue(units, evs, day(n)).map((r) => r.ref);

  test('the day after, it is due next to the anchor task', () => {
    expect(due(steps, 1)).toContain(shop.id);
    expect(due(steps, 1)).toContain(ANCHOR);
  });

  test('once replayed, no later window brings it back; the anchor task keeps its windows', () => {
    const after = [...steps, replay(shop.id, 1), replay(ANCHOR, 1)];
    for (const n of [5, 21]) {
      expect(due(after, n)).not.toContain(shop.id);
      expect(due(after, n)).toContain(ANCHOR);
    }
  });

  test('a learner who misses the first window gets it once in the window they reach, then never again', () => {
    expect(due(steps, 5)).toContain(shop.id);
    const after = [...steps, replay(shop.id, 5)];
    expect(due(after, 21)).not.toContain(shop.id);
  });

  test('the "done" events of a unit close its errand replay too', () => {
    const done = reencounterDoneEvents(unit).map((e) => (e.type === 'step' ? e.activity : ''));
    expect(done).toContain(ANCHOR);
    expect(done).toContain(shop.id);
    const closed = reencounterDoneEvents(unit).map((e, i) => stamp(e, T0 + 21 * DAY + i) as Step);
    expect(due([...steps, ...closed], 21)).not.toContain(shop.id);
  });
});

describe('errand conversations already run are listed for redoing', () => {
  test('Practice: an errand shows once it has been run, with its title and family', () => {
    expect(conversationsToRedo(units, [])).toEqual([]);
    const list = conversationsToRedo(units, [ran(shop.id, 'task', T0)]);
    expect(list).toEqual([{ id: shop.id, text: shop.title_en, unit: unit.title, errand: 'shops' }]);
  });

  test('Practice: can-do conversations stay as they were, and the check dialogue stays reserved until its check', () => {
    const cando = unit.cando.find((c) => c.task === CHECK);
    if (!cando) throw new Error('fixture has no can-do on its check dialogue');
    // A rehearsal-like practice run of the check dialogue does not open it (ASM-13).
    expect(conversationsToRedo(units, [ran(CHECK, 'rerun', T0)])).toEqual([]);
    const after = conversationsToRedo(units, [ran(CHECK, 'check', T0), ran(shop.id, 'task', T0 + 1)]);
    expect(after.map((x) => x.id)).toEqual([CHECK, shop.id]);
    expect(after[0]).toEqual({ id: CHECK, text: cando.you_en, unit: unit.title });
  });

  test('the unit page lists only its own errands that were run', () => {
    expect(errandsToRedo(unit, [])).toEqual([]);
    expect(errandsToRedo(unit, [ran(ANCHOR, 'task', T0)])).toEqual([]);
    expect(errandsToRedo(unit, [ran(shop.id, 'task', T0), ran(shop.id, 'rerun', T0 + 1)]).map((x) => x.id)).toEqual([shop.id]);
  });
});
