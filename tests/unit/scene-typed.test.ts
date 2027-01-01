/**
 * What one typed answer in a scene writes to the log (S67 and S69, amended by S79), told from the learner's side:
 * whole scenes are played and the grades counted. The runner only calls `typedAnswer`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Course } from '../../src/content/course-types';
import { buildLexiconIndex } from '../../src/content/lexicon';
import type { Unit } from '../../src/content/types';
import { history } from '../../src/planner/history';
import { formsOfLexeme, typedAnswer, type TypedOutcome } from '../../src/scene/answer';
import { advance, beatOf, hitOf, okFlag, start } from '../../src/scene/engine';
import { COPIED, type Help } from '../../src/scene/hint';
import { lineToRepeat } from '../../src/scene/repair';
import type { AskBeat, NoteBeat, PlayScene, SceneState } from '../../src/scene/types';
import { catalogue, parseCardId } from '../../src/scheduler/cards';
import type { AppEvent, Review } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { fold } from '../../src/checker/normalize';
import { numberWords } from '../../src/dialogue/numbers';
import { matchesAny } from '../../src/dialogue/match';

const units = readdirSync('content/units').filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(`content/units/${f}`, 'utf8')) as Unit);
const course = JSON.parse(readFileSync('content/course.json', 'utf8')) as Course;
const lexicon = buildLexiconIndex(course, new Map(units.map((u) => [u.id, u])));
const match = { lexicon };
const cat = catalogue(units);
const formsOf = (id: string) => formsOfLexeme(lexicon.lexeme(id));
const DAY = 86_400_000;
const T0 = new Date(2026, 2, 2, 10).getTime();
const scenes = units.flatMap((u) => (u.play?.scenes ?? []).map((scene) => ({ unit: u.id, scene })));
const sign = scenes.find((s) => s.scene.id === 'scn.L0-U01.sign') as { unit: string; scene: PlayScene };

/** A scene where the learner speaks first, and twice in a row: no line stands above either turn. */
const bare: PlayScene = {
  id: 'scn.T.bare', session: 1, title_en: 'Bare', goal_en: 'Speak first.', start: 'open',
  beats: [
    { id: 'open', kind: 'tell', text_en: 'You walk in.', next: 'hi' },
    {
      id: 'hi', kind: 'ask', cue_en: 'Greet her.', input: 'type', model_es: 'Hola, señora.', targets: ['lx.hola', 'lx.señora'],
      expect: [{ patterns: ['hola señora'], next: 'more' }], unclear: 'hi',
    },
    { id: 'more', kind: 'ask', cue_en: 'Say no.', input: 'type', model_es: 'No.', targets: ['lx.no'], expect: [{ patterns: ['no'], next: 'end' }], unclear: 'more' },
    { id: 'end', kind: 'end' },
  ],
};

interface Game { s: SceneState; log: AppEvent[]; ts: number }

/** One typed answer at the open beat, written to the log as the runner writes it. `sight`: the Spanish above the field. */
function type(scene: PlayScene, unit: string, g: Game, text: string, o: { help?: Help; sight?: string | null } = {}): TypedOutcome {
  const beat = beatOf(scene, g.s.at) as AskBeat | NoteBeat;
  const above = lineToRepeat(scene, g.s);
  const last = beatOf(scene, g.s.path[g.s.path.length - 1] ?? scene.start);
  // By default the learner sees what the screen shows: the last line, unless it is one to catch by ear.
  const sight = o.sight === null ? undefined : o.sight ?? (last.kind === 'line' && !last.by_ear && above ? above.es : undefined);
  g.ts += 20_000;
  const out = typedAnswer({
    scene, unit, state: g.s, beat, text, picked: false, help: o.help ?? 'none', ms: 4000, log: g.log, today: stamp({ type: 'kit', question: 'q', text: 't' }, g.ts).day,
    cat, match, formsOf, sight,
  });
  out.events.forEach((e, i) => g.log.push(stamp(e, g.ts + i)));
  if (out.kind === 'answer') g.s = out.next;
  return out;
}

/** Play on with the model answers until the beat `until` is open, or to the end. */
function play(scene: PlayScene, unit: string, g: Game, until?: string): Game {
  const t0 = g.ts;
  const visits = new Map<string, number>();
  for (let n = 0; n < 500 && g.s.at !== until; n++) {
    const b = beatOf(scene, g.s.at);
    const v = visits.get(b.id) ?? 0;
    visits.set(b.id, v + 1);
    g.ts += 20_000;
    if (b.kind === 'end') {
      g.log.push(stamp({ type: 'step', unit, n: scene.session, activity: scene.id, kind: 'scene', strand: 'output', ms: g.ts - t0, completed: true, context: 'replay' }, g.ts));
      return g;
    }
    if (b.kind === 'words') {
      for (const w of b.words) g.log.push(stamp({ type: 'exposure', items: [w], source: 'intro', ref: scene.id }, g.ts));
      g.s = advance(scene, g.s, { type: 'done' }, match);
    } else if (b.kind === 'line' || b.kind === 'tell' || b.kind === 'grammar') g.s = advance(scene, g.s, { type: 'done' }, match);
    else if (b.kind === 'item') g.s = advance(scene, g.s, { type: 'result', correct: true }, match);
    else if (b.kind === 'place') g.s = advance(scene, g.s, { type: 'went', text: (b.expect[v % b.expect.length] as { place: string }).place }, match);
    else if (b.kind === 'ask' && b.options) g.s = advance(scene, g.s, { type: 'said', text: b.options[v % b.options.length] as string }, match);
    else if (b.kind === 'ask' || b.kind === 'note') type(scene, unit, g, b.kind === 'note' ? (b.answers[0] as string) : b.model_es);
    else throw new Error(`no move for ${b.kind}`);
  }
  return g;
}

const fresh = (scene: PlayScene, log: AppEvent[] = [], ts = T0): Game => ({ s: start(scene), log, ts });
const reviews = (events: readonly (AppEvent | Omit<AppEvent, never>)[]): Review[] => (events as AppEvent[]).filter((e): e is Review => e.type === 'review');
const wordsOf = (r: Review[]): string[] => r.flatMap((e) => e.cards.map((c) => parseCardId(c).item));
const lastReview = (g: Game): Review => reviews(g.log).at(-1) as Review;

describe('one grade for a word in a run and in a day', () => {
  test('through every scene with the model answers, no word is graded on two cards in a run', () => {
    let log: AppEvent[] = [];
    let graded = 0;
    const twice: string[] = [];
    const wrong: string[] = [];
    scenes.forEach(({ unit, scene }, day) => {
      const before = log.length;
      const g = play(scene, unit, fresh(scene, log, T0 + day * DAY));
      const mine = wordsOf(reviews(g.log.slice(before)));
      graded += new Set(mine).size;
      for (const w of new Set(mine)) if (mine.filter((x) => x === w).length > 1) twice.push(`${scene.id} ${w}`);
      for (const e of reviews(g.log.slice(before))) if (e.attempts === 1 && e.check === 'wrong') wrong.push(`${e.item} "${e.answer}"`);
      log = g.log;
    });
    expect(twice).toEqual([]);
    // The answer the course itself gives is never a miss, also where every answer leads to the same reply.
    expect(wrong).toEqual([]);
    expect(graded).toBeGreaterThan(300);
  });

  test('a scene played again on the same day grades nothing, and the day after it does', () => {
    const { unit, scene } = sign;
    const one = play(scene, unit, fresh(scene));
    const n = one.log.length;
    const two = play(scene, unit, fresh(scene, one.log, one.ts + 60_000));
    expect(wordsOf(reviews(two.log.slice(n)))).toEqual([]);
    const m = two.log.length;
    const three = play(scene, unit, fresh(scene, two.log, T0 + DAY));
    expect(wordsOf(reviews(three.log.slice(m))).length).toBeGreaterThan(0);
  });

  test('a word the review step graded today is left alone, and a miss on it still counts', () => {
    const { unit, scene } = sign;
    const g = play(scene, unit, fresh(scene), 'say-glad');
    g.log.push(stamp({
      type: 'review', item: 'ch.mucho-gusto', unit, targets: ['ch.mucho-gusto'], cards: ['ch.mucho-gusto:audio_meaning'], rating: 3, ms: 3000, format: 'recognition',
      skill: 'listening', attempts: 1, hinted: false, check: 'correct', rate: 1, captions: false, context: 'review',
    }, g.ts + 1));
    const right = { s: g.s, log: [...g.log], ts: g.ts + 10 };
    type(scene, unit, right, 'Mucho gusto, señora.', { sight: null });
    expect(lastReview(right).cards.map((c) => parseCardId(c).item)).toEqual(['lx.señora']);
    type(scene, unit, g, 'Señora', { sight: null });
    expect(lastReview(g)).toMatchObject({ rating: 1, targets: ['ch.mucho-gusto'], cards: ['ch.mucho-gusto:audio_meaning'] });
  });
});

describe('a wrong answer', () => {
  test('misses only the words that are not in it', () => {
    const { unit, scene } = sign;
    const g = play(scene, unit, fresh(scene), 'say-glad');
    type(scene, unit, g, 'Señora');
    const r = lastReview(g);
    expect(r).toMatchObject({ rating: 1, check: 'wrong', attempts: 1, targets: ['ch.mucho-gusto'] });
    expect(r.cards.map((c) => parseCardId(c).item)).toEqual(['ch.mucho-gusto']);
  });

  test('with every word in it grades no card', () => {
    const g = fresh(bare);
    g.s = advance(bare, g.s, { type: 'done' }, match);
    type(bare, 'L0-U01', g, 'Señora... hola');
    expect(g.s.at).toBe('hi');
    expect(lastReview(g)).toMatchObject({ rating: 1, check: 'wrong', targets: [], cards: [] });
  });

  test('the try after it grades no card', () => {
    const { unit, scene } = sign;
    const g = play(scene, unit, fresh(scene), 'say-glad');
    type(scene, unit, g, 'Señora');
    play(scene, unit, g, 'say-glad');
    type(scene, unit, g, 'Mucho gusto, señora.', { sight: null });
    expect(lastReview(g)).toMatchObject({ rating: 2, attempts: 2, cards: [] });
  });
});

describe('an answer that stands in the line in sight', () => {
  test('at the first try is logged as copied and grades nothing', () => {
    const { unit, scene } = sign;
    const g = play(scene, unit, fresh(scene), 'say-glad');
    type(scene, unit, g, 'Mucho gusto');
    expect(lastReview(g)).toMatchObject({ check: COPIED, hinted: true, attempts: 1, targets: [], cards: [] });
  });

  test('the same words from memory are a recall', () => {
    const { unit, scene } = sign;
    const g = play(scene, unit, fresh(scene), 'say-glad');
    type(scene, unit, g, 'Mucho gusto', { sight: null });
    const r = lastReview(g);
    expect(r).toMatchObject({ check: 'correct', hinted: false, rating: 3 });
    expect(r.cards.length).toBeGreaterThan(0);
  });

  test('a detail taken by ear is copied once the text of its line was shown', () => {
    const found = scenes.flatMap(({ unit, scene }) => scene.beats.flatMap((b) => (b.kind === 'note' ? [{ unit, scene, note: b }] : [])))
      .find(({ scene, note }) => {
        const g = play(scene, '', fresh(scene), note.id);
        const line = lineToRepeat(scene, g.s);
        return g.s.at === note.id && line?.by_ear === true && line.es.toLowerCase().includes((note.answers[0] as string).toLowerCase());
      });
    if (!found) throw new Error('no note whose line by ear holds its answer');
    const heard = play(found.scene, found.unit, fresh(found.scene), found.note.id);
    type(found.scene, found.unit, heard, found.note.answers[0] as string);
    expect(lastReview(heard)).toMatchObject({ check: 'correct', skill: 'listening', rating: 3 });
    const read = play(found.scene, found.unit, fresh(found.scene), found.note.id);
    type(found.scene, found.unit, read, found.note.answers[0] as string, { sight: (lineToRepeat(found.scene, read.s) as { es: string }).es });
    expect(lastReview(read)).toMatchObject({ check: COPIED, cards: [], targets: [] });
  });

  test('copied answers do not fill the measure that holds a lesson back, and no scene answer does', () => {
    const { unit, scene } = sign;
    const g = play(scene, unit, fresh(scene));
    expect(reviews(g.log).some((e) => e.cards.length > 0)).toBe(true);
    expect(history(g.log, g.ts).firstAttempts).toEqual([]);
  });
});

describe('a phrase that asks for the line again', () => {
  const { unit, scene } = sign;

  test('works after a narration: the last line said comes again, and nothing is graded Again', () => {
    const g = play(scene, unit, fresh(scene), 'stop');
    expect(beatOf(scene, g.s.path[g.s.path.length - 1] as string).kind).toBe('tell');
    const n = g.log.length;
    const out = type(scene, unit, g, '¿Cómo?');
    expect(out.kind).toBe('repair');
    expect(out.kind === 'repair' && out.line?.kind).toBe('line');
    expect(g.s.at).toBe('stop');
    expect(g.log.slice(n).find((e) => e.type === 'turn')).toMatchObject({ intent: 'repair' });
    expect(reviews(g.log.slice(n)).filter((e) => e.rating === 1)).toEqual([]);
  });

  test('works at the second of two details written down from one line', () => {
    const rooms = scenes.find((s) => s.scene.id === 'scn.L0-U01.rooms') as { unit: string; scene: PlayScene };
    const g = play(rooms.scene, rooms.unit, fresh(rooms.scene), 'n-hers');
    expect(beatOf(rooms.scene, g.s.path[g.s.path.length - 1] as string).kind).toBe('note');
    const out = type(rooms.scene, rooms.unit, g, '¿Puede repetir?');
    expect(out).toMatchObject({ kind: 'repair', line: { id: 'rooms', kind: 'line' } });
  });

  test('is not taken for the no the turn hopes for', () => {
    const g = play(scene, unit, fresh(scene), 'stop');
    const out = type(scene, unit, g, 'No entiendo');
    expect(out.kind).toBe('repair');
    expect(g.s.at).toBe('stop');
  });

  test('with nothing said since the learner last spoke, there is no line, and still no grade against the turn', () => {
    const g = fresh(bare);
    g.s = advance(bare, g.s, { type: 'done' }, match);
    const first = type(bare, 'L0-U01', g, '¿Perdón?');
    expect(first).toMatchObject({ kind: 'repair', line: undefined });
    type(bare, 'L0-U01', g, 'Hola, señora');
    expect(g.s.at).toBe('more');
    const second = type(bare, 'L0-U01', g, 'No entiendo');
    expect(second).toMatchObject({ kind: 'repair', line: undefined });
    expect(g.s.at).toBe('more');
    expect(reviews(g.log).filter((e) => e.rating === 1)).toEqual([]);
  });

  test('a turn that hopes for such a phrase keeps its own reply', () => {
    const own = scenes.flatMap(({ unit: u, scene: sc }) => sc.beats.flatMap((b) => (b.kind === 'ask' && !b.options && /puede repetir/i.test(b.model_es) ? [{ u, sc, b }] : [])))[0];
    if (!own) throw new Error('no turn that hopes for ¿Puede repetir?');
    const g = play(own.sc, own.u, fresh(own.sc), own.b.id);
    const out = type(own.sc, own.u, g, own.b.model_es, { sight: null });
    expect(out.kind).toBe('answer');
    expect(g.s.at).not.toBe(own.b.id);
  });

  test('typed while it stands in the line in sight is copied, not recalled', () => {
    // *¿Cómo?* is taught in L0-U02: the course has to have taught a phrase before it counts as recalled or copied.
    const taught = (): Game => {
      const g = play(scene, unit, fresh(scene), 'stop');
      g.log.push(stamp({ type: 'exposure', items: ['ch.como'], source: 'intro', ref: 'act.test' }, g.ts));
      return g;
    };
    const read = taught();
    type(scene, unit, read, '¿Cómo?', { sight: '¿Cómo? No entiendo.' });
    const copied = reviews(read.log).filter((e) => e.item.endsWith('#repair'));
    expect(copied).toHaveLength(1);
    expect(copied[0]).toMatchObject({ check: COPIED, cards: [], targets: [] });
    const said = taught();
    type(scene, unit, said, '¿Cómo?', { sight: null });
    const recalled = reviews(said.log).filter((e) => e.item.endsWith('#repair'));
    expect(recalled).toHaveLength(1);
    expect(recalled[0]).toMatchObject({ check: 'correct', targets: ['ch.como'] });
    expect(recalled[0]?.cards.length).toBe(1);
  });

  test('across the course, such a phrase never counts against the words of a turn, and the turns named by the audit let it through', () => {
    const PHRASES = ['No entiendo', '¿Perdón?', '¿Cómo?', '¿Puede repetir?', 'Más despacio', 'Más despacio, por favor'];
    const against: string[] = [];
    const taken = new Set<string>();
    for (const { unit: u, scene: sc } of scenes) {
      for (const b of sc.beats) {
        if ((b.kind !== 'ask' && b.kind !== 'note') || (b.kind === 'ask' && b.options)) continue;
        for (const p of PHRASES) {
          const s: SceneState = { ...start(sc), at: b.id, path: [] };
          const out = typedAnswer({ scene: sc, unit: u, state: s, beat: b, text: p, picked: false, help: 'none', ms: 1, log: [], today: '2026-03-02', cat, match, formsOf, sight: undefined });
          if (out.kind !== 'answer') continue;
          taken.add(`${sc.id}#${b.id} ${p}`);
          if (reviews(out.events as AppEvent[]).some((e) => e.rating === 1 && e.targets.length > 0)) against.push(`${sc.id}#${b.id} "${p}"`);
        }
      }
    }
    expect(against).toEqual([]);
    // Turns that took a phrase for a plain *no* or *más* before S79.
    for (const k of ['scn.L0-U01.sign#stop No entiendo', 'scn.L0-U02.slower#say-more Más despacio', 'scn.L0-U04.togo#ask-more Más despacio']) {
      const [beat] = k.split(' ');
      expect(scenes.some(({ scene: sc }) => sc.beats.some((b) => `${sc.id}#${b.id}` === beat)), beat).toBe(true);
      expect(taken.has(k), k).toBe(false);
    }
  });
});

describe('a detail by ear holds one number (S84)', () => {
  const party = scenes.find((s) => s.scene.id === 'scn.L0-U05.party') as { unit: string; scene: PlayScene };

  test('both numbers of the line written down are a miss, and the number alone or in its phrase is right', () => {
    const { unit, scene } = party;
    // A miss still counts: the hedge grades the number as the wrong number alone does.
    const wrong = play(scene, unit, fresh(scene), 'n-bread');
    type(scene, unit, wrong, 'cincuenta');
    const plain = lastReview(wrong);
    expect(plain.targets).toEqual(['lx.sesenta']);
    expect(plain.cards.length).toBeGreaterThan(0);
    for (const hedge of ['cincuenta sesenta', 'sesenta o cincuenta', 'sesenta, cincuenta pesos']) {
      const g = play(scene, unit, fresh(scene), 'n-bread');
      type(scene, unit, g, hedge);
      expect(g.s.at, hedge).toBe('n-bread-no');
      expect(lastReview(g), hedge).toMatchObject({ item: 'scn.L0-U05.party#n-bread', rating: 1, targets: plain.targets, cards: plain.cards });
    }
    for (const fine of ['sesenta', 'Sesenta pesos.', 'cuesta sesenta pesos']) {
      const g = play(scene, unit, fresh(scene), 'n-bread');
      type(scene, unit, g, fine);
      expect(g.s.at, fine).toBe('door');
      expect(lastReview(g), fine).toMatchObject({ rating: 3, targets: ['lx.sesenta'] });
    }
  });

  test('across the course every detail by ear still takes each of its own answers', () => {
    const refused: string[] = [];
    for (const { scene: sc } of scenes) {
      for (const b of sc.beats) {
        if (b.kind !== 'note') continue;
        for (const answer of b.answers) {
          const s = advance(sc, { ...start(sc), at: b.id, path: [] }, { type: 'wrote', text: answer }, match);
          if (!s.flags.includes(okFlag(b.field))) refused.push(`${sc.id}#${b.id} "${answer}"`);
        }
      }
    }
    expect(refused).toEqual([]);
  });
});

describe('a typed number turn takes one number (S84 for typed turns)', () => {
  const night = scenes.find((s) => s.scene.id === 'scn.L0-U05.night') as { unit: string; scene: PlayScene };

  test('two numbers at the taxi price are no answer, and the price alone or in its phrase is', () => {
    const { unit, scene } = night;
    const wrong = play(scene, unit, fresh(scene), 'say-thirty');
    type(scene, unit, wrong, 'hola', { sight: null });
    const plain = lastReview(wrong);
    expect(plain).toMatchObject({ item: 'scn.L0-U05.night#say-thirty', targets: ['lx.treinta', 'lx.peso'] });
    for (const hedge of ['trece treinta', 'treinta o trece pesos', 'treinta, cuarenta']) {
      const g = play(scene, unit, fresh(scene), 'say-thirty');
      type(scene, unit, g, hedge, { sight: null });
      expect(g.s.at, hedge).toBe('say-thirty-no');
      // The number is missed; *pesos* only where it was not written.
      expect(lastReview(g), hedge).toMatchObject({ item: plain.item, rating: 1, targets: /pesos/.test(hedge) ? ['lx.treinta'] : plain.targets });
    }
    for (const fine of ['treinta', 'Treinta pesos.', 'son treinta pesos']) {
      const g = play(scene, unit, fresh(scene), 'say-thirty');
      type(scene, unit, g, fine, { sight: null });
      expect(g.s.at, fine).toBe('pay');
    }
  });

  // The entry that holds the wording letter by letter, not the first one a typo away (S91).
  // One test a unit: the whole course in one test outgrew the time limit.
  test.each(units.filter((u) => u.play).map((u) => u.id))('%s: every wording a typed turn lists leads where the entry that lists it says', (id) => {
    const moved: string[] = [];
    for (const { scene: sc } of scenes.filter((s) => s.unit === id)) {
      for (const b of sc.beats) {
        if (b.kind !== 'ask' || b.input !== 'type') continue;
        for (const e of b.expect) {
          for (const p of e.patterns) {
            if (p.includes('{')) continue;
            const plain = b.expect.find((x) => matchesAny(x.patterns, p));
            const s = advance(sc, { ...start(sc), at: b.id, path: [] }, { type: 'said', text: p }, match);
            const want = beatOf(sc, plain?.next ?? b.unclear);
            // A fork resolves at once, so compare what is shown only where the answer leads to a beat that is shown.
            if (want.kind !== 'fork' && s.at !== want.id) moved.push(`${sc.id}#${b.id} "${p}" -> ${s.at}, was ${want.id}`);
          }
        }
      }
    }
    expect(moved).toEqual([]);
  });
});

describe('a denial that takes no comma (S87)', () => {
  const beat = {
    id: 'me', kind: 'ask', cue_en: 'Say that it is you.', input: 'type', model_es: 'Soy yo.', targets: [], unclear: 'again',
    expect: [{ patterns: ['no soy'], next: 'again', targets: [], also: true, unbroken: true }, { patterns: ['soy yo', 'yo'], next: 'glad' }],
  } as AskBeat;

  test('"No soy yo" is the denial; "No, soy yo" and "¡No! ¡Soy yo!" are the answer', () => {
    expect(hitOf(beat, 'No soy yo', match)?.next).toBe('again');
    expect(hitOf(beat, 'No, no soy yo.', match)?.next).toBe('again');
    expect(hitOf(beat, 'No, soy yo.', match)?.next).toBe('glad');
    expect(hitOf(beat, '¡No! ¡Soy yo!', match)?.next).toBe('glad');
    expect(hitOf(beat, 'No, no, soy yo', match)?.next).toBe('glad');
  });

  test('across the course the mark stands only on entries that are denials: every wording begins with no and has a second word', () => {
    const odd: string[] = [];
    let marked = 0;
    for (const { scene: sc } of scenes) {
      for (const b of sc.beats) {
        if (b.kind !== 'ask') continue;
        for (const e of b.expect) {
          if (!e.unbroken) continue;
          marked += 1;
          if (b.input !== 'type' || !e.patterns.every((p) => /^no \S/.test(p))) odd.push(`${sc.id}#${b.id} ${e.patterns.join(' | ')}`);
        }
      }
    }
    expect(odd).toEqual([]);
    expect(marked).toBeGreaterThan(0);
  });

  test('across the course, at a turn with such an entry, "No," before the hoped answer leads where the hoped answer leads', () => {
    const caught: string[] = [];
    for (const { scene: sc } of scenes) {
      for (const b of sc.beats) {
        if (b.kind !== 'ask' || b.input !== 'type' || !b.expect.some((e) => e.unbroken) || /^(¡|¿)?no\b/i.test(b.model_es)) continue;
        const at = (text: string) => advance(sc, { ...start(sc), at: b.id, path: [] }, { type: 'said', text }, match).at;
        const said = `No, ${b.model_es.charAt(0).toLowerCase()}${b.model_es.slice(1)}`;
        if (at(said) !== at(b.model_es)) caught.push(`${sc.id}#${b.id} "${said}" -> ${at(said)}`);
      }
    }
    expect(caught).toEqual([]);
  });
});

describe('digits are no number word (S81)', () => {
  const party = scenes.find((s) => s.scene.id === 'scn.L0-U05.party') as { unit: string; scene: PlayScene };
  const turns = (g: Game) => g.log.filter((e) => e.type === 'turn');

  test('"60" where the word is asked for moves nothing and grades nothing, and the word typed next is a first try', () => {
    const { unit, scene } = party;
    const g = play(scene, unit, fresh(scene), 'n-bread');
    const before = reviews(g.log).length;
    expect(type(scene, unit, g, '60').kind).toBe('spell');
    expect(type(scene, unit, g, '60 pesos').kind).toBe('spell');
    expect(g.s.at).toBe('n-bread');
    expect(reviews(g.log).length).toBe(before);
    expect(turns(g).slice(-2).map((e) => e.type === 'turn' && e.intent)).toEqual(['digits', 'digits']);
    expect(type(scene, unit, g, 'sesenta').kind).toBe('answer');
    expect(lastReview(g)).toMatchObject({ item: 'scn.L0-U05.party#n-bread', attempts: 1, rating: 3, targets: ['lx.sesenta'] });
    expect(lastReview(g).cards.length).toBe(1);
  });

  test('the wrong number in digits is asked for as a word too, and a number that is no target passes', () => {
    const { unit, scene } = party;
    const g = play(scene, unit, fresh(scene), 'n-bread');
    expect(type(scene, unit, g, '50').kind).toBe('spell');
    // The greeting of the first scene teaches no number: digits in it are read as before.
    const h = play(sign.scene, sign.unit, fresh(sign.scene), 'say-glad');
    expect(type(sign.scene, sign.unit, h, 'Mucho gusto, 2 señoras').kind).toBe('answer');
  });

  test('across the course no typed turn or note grades a card for a number written in digits', () => {
    const digitsOf = new Map<string, string>();
    for (let n = 0; n <= 100; n++) digitsOf.set(fold(numberWords(n)), String(n));
    const graded: string[] = [];
    let asked = 0;
    for (const { unit: u, scene: sc } of scenes) {
      for (const b of sc.beats) {
        if ((b.kind !== 'ask' && b.kind !== 'note') || (b.kind === 'ask' && b.options)) continue;
        const model = b.kind === 'note' ? (b.answers[0] as string) : b.model_es;
        const typed = model.replace(/[\p{L}]+/gu, (w) => digitsOf.get(fold(w.toLowerCase())) ?? w);
        const numbers = [...b.targets, ...(b.kind === 'ask' ? b.expect.flatMap((e) => e.targets ?? []) : [])].filter((id) => formsOf(id).some((f) => digitsOf.has(fold(f.toLowerCase()))));
        if (typed === model || !numbers.length) continue;
        asked += 1;
        const s: SceneState = { ...start(sc), at: b.id, path: [] };
        const out = typedAnswer({ scene: sc, unit: u, state: s, beat: b, text: typed, picked: false, help: 'none', ms: 1, log: [], today: '2026-03-02', cat, match, formsOf, sight: undefined });
        if (out.kind !== 'spell' || reviews(out.events as AppEvent[]).length) graded.push(`${sc.id}#${b.id} "${typed}"`);
      }
    }
    expect(asked).toBeGreaterThan(10);
    expect(graded).toEqual([]);
  });
});

describe('an exact answer goes before a forgiven typo (S91)', () => {
  const turn = (...expect: [string[], string][]) => ({ id: 'q', kind: 'ask', cue_en: 'Say it.', input: 'type', model_es: 'Me encanta.', targets: [], unclear: 'no', expect: expect.map(([patterns, next]) => ({ patterns, next })) }) as AskBeat;
  const to = (b: AskBeat, text: string) => hitOf(b, text, match)?.next;

  test('a later entry that the answer matches letter by letter wins over an earlier one a letter away', () => {
    const b = turn([['me encantan'], 'many'], [['me encanta'], 'one']);
    expect(to(b, '¡Me encanta!')).toBe('one');
    expect(to(b, 'Me encantan')).toBe('many');
    const doctor = turn([['es médica', 'es doctora'], 'she'], [['es médico'], 'he']);
    expect(to(doctor, 'Es médico')).toBe('he');
  });

  test('a typo in a longer answer is still forgiven when only a part of it is matched exactly later', () => {
    const b = turn([['no me encantan'], 'no-love'], [['me'], 'short'], [['no'], 'bare']);
    expect(to(b, 'No me encantann')).toBe('no-love');
  });

  test('with no exact entry the first forgiven one still takes the answer', () => {
    expect(to(turn([['me encantan'], 'many'], [['bueno'], 'one']), 'Me encantann')).toBe('many');
  });
});

describe('a comma in a listed answer asks for a comma (S92)', () => {
  const beat = {
    id: 'seat', kind: 'ask', cue_en: 'Take seat five.', input: 'type', model_es: 'El cinco.', targets: [], unclear: 'again',
    expect: [
      { patterns: ['el cinco no, el cuarenta'], next: 'again', targets: [], also: true },
      { patterns: ['el cinco no el cuarenta', 'el cinco'], next: 'fine' },
    ],
  } as AskBeat;

  test('the place of the comma tells the two choices apart', () => {
    expect(hitOf(beat, 'El cinco no, el cuarenta.', match)?.next).toBe('again');
    expect(hitOf(beat, 'El cinco no. El cuarenta.', match)?.next).toBe('again');
    expect(hitOf(beat, 'El cinco, no el cuarenta.', match)?.next).toBe('fine');
  });

  test('without a comma the learner gets the kinder reading', () => {
    expect(hitOf(beat, 'el cinco no el cuarenta', match)?.next).toBe('fine');
  });

  test('a listed answer without a comma takes one all the same, and a stop at its end asks for nothing', () => {
    expect(matchesAny(['si soy yo'], 'Sí, soy yo')).not.toBeNull();
    expect(matchesAny(['Sí, soy yo.'], 'sí, soy yo')).not.toBeNull();
    expect(matchesAny(['no, {a}'], 'No, Ana')).not.toBeNull();
    expect(matchesAny(['no, {a}'], 'No Ana')).toBeNull();
  });
});
