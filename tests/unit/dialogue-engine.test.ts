import { beforeAll, describe, expect, test } from 'vitest';
import { content } from '../../src/content';
import type { LexiconIndex } from '../../src/content/lexicon';
import type { Dialogue, Unit } from '../../src/content/types';
import { DialogueEngine, compilePattern, inputTokens, matchPattern, mostlyEnglish, numberWords, openLevels, runSetup, rehearsalOffer, fillName } from '../../src/dialogue';
import type { AppEvent, EventInput } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { T0, fixtureUnit } from './helpers/planner';

const greet = fixtureUnit.dialogues.find((d) => d.id === 'dlg.L0-U01.greet') as Dialogue;
const NAME = 'Ana María';

/**
 * Walk a dialogue as a learner with scripted support: each visit to a turn taps the next scripted line (an
 * information gap loops back to the same question turn until the learner moves on). `misfire` gives the number of
 * noise answers to send at a turn first (the repair path).
 */
function walk(d: Dialogue, eng: DialogueEngine, misfire: (node: string) => number = () => 0): string[] {
  const path: string[] = [];
  const noise = new Map<string, number>();
  const visits = new Map<string, number>();
  for (let i = 0; i < 400 && !eng.done; i++) {
    const v = eng.view();
    path.push(v.kind === 'end' ? 'end' : v.node.id);
    if (v.kind === 'partner') eng.advance();
    else if (v.kind === 'recast') eng.acceptRecast();
    else if (v.kind === 'turn') {
      const n = noise.get(v.node.id) ?? 0;
      if (n < misfire(v.node.id)) {
        noise.set(v.node.id, n + 1);
        eng.submit('zzz qqq', 'typed');
      } else {
        const k = visits.get(v.node.id) ?? 0;
        visits.set(v.node.id, k + 1);
        const lines = v.node.support?.scripted ?? [];
        const line = fillName(lines[k % Math.max(1, lines.length)] ?? v.node.model_es ?? '', NAME);
        const r = eng.submit(line, 'choice');
        expect(r.kind, `${d.id} ${v.node.id}: "${line}"`).toBe('matched');
      }
    }
  }
  return path;
}

describe('matcher', () => {
  const m = (p: string, text: string, name?: string) => matchPattern(compilePattern(p), inputTokens(text), { name });
  test('contiguous match anywhere, after the fold and punctuation removal', () => {
    expect(m('cómo se llama usted', 'Mucho gusto. ¿Como se llama usted?')).not.toBeNull();
    expect(m('cómo se llama usted', 'cómo usted se llama')).toBeNull();
  });
  test('{slot} takes 1 to 3 tokens; {name} captures the learner name', () => {
    expect(m('tengo {slot} hermanos', 'tengo dos hermanos')).not.toBeNull();
    expect(m('tengo {slot} hermanos', 'tengo hermanos')).toBeNull();
    expect(m('tengo {slot} hermanos', 'tengo uno dos tres cuatro hermanos')).toBeNull();
    expect(m('me llamo {name}', 'Sí, soy yo. Me llamo Ana María.', NAME)?.slots.name).toBe('ana maria');
    expect(m('me llamo {name}', 'me llamo Sam')?.slots.name).toBe('sam');
  });
  test('digits read as Spanish number words, 1 as uno, un or una', () => {
    expect(numberWords(21)).toBe('veintiuno');
    expect(numberWords(35)).toBe('treinta y cinco');
    expect(numberWords(120)).toBe('ciento veinte');
    expect(numberWords(2500)).toBe('dos mil quinientos');
    expect(m('el cuarto dos', 'el cuarto 2')).not.toBeNull();
    expect(m('tengo un hermano', 'tengo 1 hermano')).not.toBeNull();
    expect(m('tengo una hermana', 'Tengo 1 hermana.')).not.toBeNull();
    expect(m('con veinte', 'con 20')).not.toBeNull();
  });
  test('an unbroken match takes no punctuation between its words (S87)', () => {
    const u = (p: string, text: string) => matchPattern(compilePattern(p), inputTokens(text), { unbroken: true });
    expect(u('no soy', 'No soy yo.')).not.toBeNull();
    expect(u('no soy', 'No, soy yo.')).toBeNull();
    expect(u('no soy', '¡No! ¡Soy yo!')).toBeNull();
    expect(u('no soy', 'no, no, soy yo')).toBeNull();
    expect(u('no es', 'No... es gratis')).toBeNull();
    // The full denial has its comma before the words of the pattern, not between them.
    expect(u('no soy', 'No, no soy yo.')).not.toBeNull();
    // One word, and punctuation after the last word, are as before.
    expect(u('no', 'No, soy yo.')).not.toBeNull();
    expect(u('soy yo', 'No, soy yo.')).not.toBeNull();
    // A number written in digits keeps the break after it.
    expect(u('veinte pesos', '20, pesos')).toBeNull();
    expect(u('veinte pesos', '20 pesos.')).not.toBeNull();
    // Without the option nothing changes.
    expect(m('no soy', 'No, soy yo.')).not.toBeNull();
    expect(inputTokens('No, soy yo.').map((x) => x.t)).toEqual(['no', 'soy', 'yo']);
  });
  test('accepted typos need the lexicon; English is detected', async () => {
    const lex = await content.lexicon();
    const p = compilePattern('buenas tardes');
    expect(matchPattern(p, inputTokens('buenas trades'), { lexicon: lex })).not.toBeNull();
    expect(matchPattern(p, inputTokens('buenas trades'))).toBeNull();
    expect(mostlyEnglish('hello my name is Sam', lex)).toBe(true);
    expect(mostlyEnglish('me llamo Sam', lex)).toBe(false);
  });
});

describe('engine on the fixture dialogue', () => {
  const run = (level: 'scripted' | 'cued' | 'free', context: 'task' | 'check' = 'task') =>
    new DialogueEngine(greet, { context, level, learnerName: NAME, seed: 's', unseen: true });

  test('scripted: options hold the line and at most 2 distractors that this turn does not accept', () => {
    const e = run('scripted');
    e.advance();
    const v = e.view();
    if (v.kind !== 'turn') throw new Error('expected a turn');
    expect(v.options.filter((o) => !o.distractor).map((o) => o.text)).toEqual(['Buenas tardes, señora.']);
    expect(v.options.filter((o) => o.distractor).length).toBeLessThanOrEqual(2);
  });

  test.each(['scripted', 'cued', 'free'] as const)('%s run reaches the end with every condition met', (level) => {
    const e = run(level);
    walk(greet, e);
    expect(e.view()).toMatchObject({ kind: 'end', completed: true, success: true });
    const types = e.events.map((x) => x.type);
    expect(types.filter((t) => t === 'turn')).toHaveLength(3);
    expect(types.slice(-2)).toEqual(['dialogue', 'exposure']);
    expect(e.events.find((x) => x.type === 'dialogue')).toMatchObject({ completed: true, startLevel: level, lowestLevel: level, met: ['greeted', 'gave_name', 'got_name'] });
  });

  test('repair: unclear goes to the clarification line and back; hints at the second; recast at the third', () => {
    const e = run('free');
    e.advance();
    expect(e.submit('zzz', 'typed')).toMatchObject({ kind: 'unclear', hints: false, recast: false });
    expect(e.view()).toMatchObject({ kind: 'partner', repair: true, node: { id: 'n2r' } });
    e.advance();
    expect(e.submit('qqq')).toMatchObject({ kind: 'unclear', hints: true });
    e.advance();
    expect(e.view()).toMatchObject({ kind: 'turn', hints: true, chips: ['buenas tardes'] });
    expect(e.submit('xxx')).toMatchObject({ recast: true });
    expect(e.view()).toMatchObject({ kind: 'recast', model: 'Buenas tardes, señora.' });
    expect(e.acceptRecast()).toMatchObject({ kind: 'matched', intent: 'greet', sets: ['greeted'] });
    expect(e.events.find((x) => x.type === 'error')).toMatchObject({ wrong: 'xxx', corrected: 'Buenas tardes, señora.', source: 'app' });
    walk(greet, e);
    expect(e.success).toBe(true);
  });

  test('English input goes to on_english when present, else on_unclear; never marked wrong', () => {
    const e = run('free');
    e.advance();
    expect(e.submit('good afternoon my friend')).toMatchObject({ kind: 'english' });
    expect(e.view()).toMatchObject({ kind: 'partner', node: { id: 'n2r' } });
    const d: Dialogue = { ...greet, nodes: [...greet.nodes.map((n) => (n.id === 'n2' ? { ...n, on_english: 'n2e' } : n)), { id: 'n2e', speaker: 'lupe', es: 'En español, por favor.', en: 'In Spanish, please.', next: 'n2' }] };
    const e2 = new DialogueEngine(d, { context: 'task', level: 'free' });
    e2.advance();
    e2.submit('hello good afternoon');
    expect(e2.view()).toMatchObject({ kind: 'partner', node: { id: 'n2e' } });
  });

  test('wrong_register replays on_unclear with a register hint, sets nothing, keeps the turn open', () => {
    const d: Dialogue = { ...greet, nodes: greet.nodes.map((n) => (n.id === 'n6' ? { ...n, wrong_register: ['y tú', 'cómo te llamas'] } : n)) };
    const e = new DialogueEngine(d, { context: 'task', level: 'free', learnerName: NAME });
    e.advance(); e.submit('Buenas tardes'); e.advance(); e.submit('Me llamo Ana María'); e.advance();
    expect(e.submit('Mucho gusto. ¿Y tú?')).toMatchObject({ kind: 'wrong_register', register: 'usted', speaker: 'lupe' });
    expect(e.met).toEqual(['greeted', 'gave_name']);
    e.advance();
    expect(e.view()).toMatchObject({ kind: 'turn', node: { id: 'n6' }, unclear: 0 });
  });

  test('requires: an intent matches only once its conditions are set', () => {
    const nodes = greet.nodes.map((n) => (n.id === 'n6'
      ? { ...n, expect: [{ intent: 'ask_after_name', patterns: ['y usted'], sets: ['got_name'], next: 'n7', requires: ['missing'] }, ...(n.expect ?? []).map((x) => ({ ...x, intent: 'plain' }))] }
      : n));
    const e = new DialogueEngine({ ...greet, nodes }, { context: 'task', level: 'free' });
    e.advance(); e.submit('Buenas tardes'); e.advance(); e.submit('me llamo Sam'); e.advance();
    expect(e.submit('¿Y usted?')).toMatchObject({ intent: 'plain' });
  });

  test('stepping down costs nothing, makes a check run practice, and free opens after a cued success', () => {
    const e = run('cued', 'check');
    e.advance();
    e.stepDown('scripted');
    walk(greet, e);
    const runEv = e.events.find((x) => x.type === 'dialogue');
    expect(runEv).toMatchObject({ context: 'rerun', lowestLevel: 'scripted', completed: true });
    const log = (ev: EventInput[]): AppEvent[] => ev.map((x, i) => stamp(x, T0 + i));
    expect(openLevels(log(e.events), greet.id)).toEqual(['scripted', 'cued']);
    const c = run('cued');
    walk(greet, c);
    expect(openLevels(log(c.events), greet.id)).toEqual(['scripted', 'cued', 'free']);
  });

  test('spoken answers follow the model and mark the run spoken; leaving writes an incomplete run', () => {
    const e = run('free');
    e.advance();
    expect(e.spokenAnswer(false)).toBeNull();
    expect(e.spokenAnswer(true)).toMatchObject({ intent: 'greet' });
    e.leave();
    expect(e.events.at(-1)).toMatchObject({ type: 'dialogue', completed: false, spoken: true });
  });

  test('check runs: 2 rehearsals of the anchor, unseen, captions off, name asked once', () => {
    expect(rehearsalOffer(fixtureUnit, [])).toEqual({ dialogue: 'dlg.L0-U01.greet', remaining: 2 });
    const s = runSetup(fixtureUnit, fixtureUnit.check.cando_task, 'check', []);
    expect(s).toMatchObject({ context: 'check', level: 'cued', unseen: true, captions: false, askName: true });
    const named = [stamp({ type: 'settings', learnerName: 'Ana' }, T0)];
    expect(runSetup(fixtureUnit, greet.id, 'task', named)).toMatchObject({ level: 'scripted', askName: false });
  });
});

describe('every dialogue of the real units (ARC-16, GAM-15)', () => {
  let units: Unit[];
  let lexicon: LexiconIndex;
  beforeAll(async () => {
    units = [...(await content.loadAll()).values()];
    lexicon = await content.lexicon();
  });

  test('the 15 units are loaded', () => {
    expect(units.length).toBe(15);
  });

  test('each dialogue reaches its end with scripted support and meets every success condition', () => {
    let count = 0;
    for (const u of units) for (const d of u.dialogues) {
      const e = new DialogueEngine(d, { context: 'task', level: 'scripted', learnerName: NAME, lexicon, seed: 'walk' });
      walk(d, e);
      expect(e.done, d.id).toBe(true);
      expect(e.view(), d.id).toMatchObject({ kind: 'end', completed: true });
      expect(e.met, d.id).toEqual(d.success.map((s) => s.id));
      count += 1;
    }
    expect(count).toBeGreaterThanOrEqual(25);
  });

  test('each dialogue survives a repair path: noise at every turn until the recast, then the end', () => {
    for (const u of units) for (const d of u.dialogues) {
      const e = new DialogueEngine(d, { context: 'task', level: 'free', learnerName: NAME, lexicon, seed: 'repair' });
      const path = walk(d, e, () => 3);
      expect(e.done, d.id).toBe(true);
      expect(path.some((id) => d.nodes.find((n) => n.id === id)?.negotiation !== undefined), d.id).toBe(true);
      expect(e.events.filter((x) => x.type === 'error').length, d.id).toBeGreaterThan(0);
    }
  });

  test('L1-U07: an hour or a price said back in any correct form reaches the right intent', () => {
    const u = units.find((x) => x.id === 'L1-U07') as Unit;
    const first = (dlg: string, node: string, text: string) => u.dialogues.find((d) => d.id === dlg)?.nodes.find((n) => n.id === node)?.expect
      ?.find((e) => e.patterns.some((p) => matchPattern(compilePattern(p), inputTokens(text), { lexicon })))?.intent;
    for (const t of ['Un boleto para las ocho y media, por favor.', 'Para las ocho treinta.', 'A las 8:30.', 'ocho y treinta']) {
      expect(first('dlg.L1-U07.ticket', 'c4', t), t).toBe('early');
    }
    expect(first('dlg.L1-U07.ticket', 'c4', 'Para las ocho.')).toBe('unsaid');
    expect(first('dlg.L1-U07.ticket', 'c4', 'El primero.')).toBe('which_one');
    for (const t of ['Para las once y media.', 'Para las once treinta.', '11:30']) expect(first('dlg.L1-U07.check', 'k8', t), t).toBe('late');
    for (const t of ['diez y media', '10:30']) expect(first('dlg.L1-U07.check', 'k8', t), t).toBe('unsaid');
    expect(first('dlg.L1-U07.check', 'k8', 'El otro.')).toBe('which_one');
    for (const t of ['El de ciento cuarenta.', '140', 'Redondo.']) expect(first('dlg.L1-U07.ticket', 'c9', t), t).toBe('choose_round');
    expect(first('dlg.L1-U07.ticket', 'c9', 'El de ciento treinta.')).toBe('unsaid');
    expect(first('dlg.L1-U07.ticket', 'b4', 'Aquí tiene, 8.50.')).toBe('pay');
  });
});
