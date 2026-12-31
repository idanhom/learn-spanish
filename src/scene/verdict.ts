/**
 * What the learner sees about the line they just said (S63), above the reply. The check says that the Spanish fits the
 * moment, so it is stricter than the talk, which also goes on after one word or a slip. A line the story does not
 * accept gets no mark: the reply corrects it. Pure.
 */
import { fold, normalize } from '../checker/normalize';
import { SLOT_MAX_TOKENS } from '../config';
import { inputTokens, matchesAny, type MatchOptions } from '../dialogue/match';
import { hitOf } from './engine';
import { OWN } from './hint';
import type { AskBeat, PlayScene } from './types';

export type Verdict =
  /** `spelled`: the same words with their accents, when some were left out */
  | { kind: 'good'; spelled?: string }
  /** A choice in the story, where no line is better */
  | { kind: 'choice' }
  /** The talk goes on, but the line was short or had a slip; `way`: one way to answer, unless the rest is asked for next */
  | { kind: 'understood'; way?: string }
  | { kind: 'none' };

/** The reply leads back to the question before the learner says anything else. */
function leadsBack(scene: PlayScene, from: string, to: string): boolean {
  const seen = new Set<string>();
  const todo = [from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    if (id === to) return true;
    const b = scene.beats.find((x) => x.id === id);
    if (!b || seen.has(id)) continue;
    seen.add(id);
    if (b.kind === 'fork') todo.push(b.yes, b.no);
    else if (b.kind === 'line' || b.kind === 'tell' || b.kind === 'words' || b.kind === 'grammar') todo.push(b.next);
  }
  return false;
}

/** What may stand beside any answer: a courtesy, or the name of somebody in the story. Folded. */
const BESIDE = new Set(('si hola perdon disculpe disculpa gracias señor señora senor senora don doña dona lupe guadalupe canela memo mariana beto sofia tomas ernesto tere').split(' '));

/**
 * *Por favor* is a courtesy only as the two words together. Alone, *por* is a preposition of the answer, and a wrong one
 * (*Busca a alguien por la cocina*) must not pass as a side word.
 */
const porFavor = (tokens: readonly { t: string }[], i: number): boolean =>
  (tokens[i]?.t === 'por' && tokens[i + 1]?.t === 'favor') || (tokens[i]?.t === 'favor' && tokens[i - 1]?.t === 'por');

/** The small words a beginner drops where English has none or puts none: links and the forms of ser and estar. Folded. */
const LINK = new Set('a al de del con en que por para es son soy eres somos esta estan estoy estas estamos'.split(' '));
/** May stand in the gap beside a link (*cerca casa* for *cerca de su casa*). Alone they are no slip: *Toma clase* is good Spanish. */
const DETERMINER = new Set('el la los las un una mi tu su'.split(' '));

/**
 * Two words side by side that the model answer keeps apart by nothing but small words (*cerca la iglesia* for *cerca de
 * la iglesia*, S90). Each word stands in the model, so only their order tells. A pair that the model or the matched
 * pattern has side by side is right, and so is one with a stop or a comma between the two, or one whose small words
 * stand elsewhere in the line (*Dice Beto que trabaja aquí*).
 */
function dropsLink(b: AskBeat, pattern: string, text: string): boolean {
  const input = inputTokens(text);
  const model = inputTokens(b.model_es).map((x) => x.t);
  const listed = inputTokens(pattern.replace(/\{[a-z_]+\}/g, ' . ')).map((x) => ({ t: x.t, brk: x.brk }));
  const beside = (x: string, y: string): boolean =>
    model.some((t, i) => t === x && model[i + 1] === y) || listed.some((w, i) => w.t === x && !w.brk && listed[i + 1]?.t === y);
  const count = (list: readonly string[], w: string): number => list.filter((t) => t === w).length;
  const said = input.map((x) => x.t);
  const small = (w: string | undefined): boolean => w !== undefined && (LINK.has(w) || DETERMINER.has(w));
  const apart = (x: string, y: string): boolean => model.some((t, i) => {
    if (t !== x) return false;
    // The word after the gap may be a small one itself (*cerca su casa*), so each end is tried.
    for (let j = i + 2; j < model.length && small(model[j - 1]); j++) {
      if (model[j] === y && model.slice(i + 1, j).some((w) => LINK.has(w) && count(said, w) < count(model, w))) return true;
    }
    return false;
  });
  return input.some(({ t, brk }, i) => {
    const next = input[i + 1]?.t;
    return next !== undefined && !brk && !beside(t, next) && apart(t, next);
  });
}

/** The words that carry *mí* and *ti*, which never stand without one. Folded. */
const PREPOSITION = new Set('a de en para por sin hacia sobre'.split(' '));
const AFTER_MI = new Set('me tambien tampoco si no'.split(' '));

/** *Mí me gusta*, *¿Y ti?*: the pronoun without its preposition. Folded, *mí* is told from *mi hermana* by what follows. */
function bareTonic(text: string): boolean {
  const input = inputTokens(text);
  return input.some(({ t, brk }, i) => {
    const next = brk ? undefined : input[i + 1]?.t;
    const tonic = t === 'ti' || (t === 'mi' && (next === undefined || AFTER_MI.has(next)));
    return tonic && !(i > 0 && PREPOSITION.has(input[i - 1]!.t));
  });
}

/**
 * The text is the answer and nothing but the answer: the pattern matches exactly (accents aside), and each word it does
 * not name belongs to the model answer, or is a courtesy or a name (some keyboards have no ñ). Where the learner tells their own name or country,
 * the words of a slot are free.
 */
function complete(b: AskBeat, patterns: readonly string[], text: string, name: string | undefined): boolean {
  if (bareTonic(text)) return false;
  const input = inputTokens(text);
  const own = b.model_es.split(/[^\p{L}]+/u).some((w) => OWN.has(w));
  const known = new Set([...BESIDE, ...inputTokens(b.model_es).map((x) => x.t)]);
  return patterns.some((p) => {
    // Without the lexicon a typo does not match.
    const m = matchesAny([p], text, { name });
    if (!m) return false;
    const named = new Set(inputTokens(p.replace(/\{[a-z_]+\}/g, ' ')).map((x) => x.t));
    const end = own && p.endsWith('}') ? m.end + SLOT_MAX_TOKENS - 1 : m.end;
    if (dropsLink(b, p, text)) return false;
    return input.every(({ t, alts = [] }, i) => [t, ...alts].some((w) => known.has(w)) || porFavor(input, i) || (i >= m.start && i < end && (own || named.has(t))));
  });
}

const words = (text: string): string => (normalize(text).toLowerCase().match(/[\p{L}\d]+/gu) ?? []).join(' ');

export function verdict(scene: PlayScene, b: AskBeat, text: string, o: MatchOptions = {}): Verdict {
  if (b.choice) return { kind: 'choice' };
  const hit = hitOf(b, text, o);
  if (!hit || hit.fits === false || leadsBack(scene, hit.next, b.id)) return { kind: 'none' };
  if (b.input === 'pick') return { kind: 'good' };
  if ((!hit.also || hit.full) && complete(b, hit.patterns, text, o.name)) {
    const [mine, model] = [words(text), words(b.model_es)];
    return mine !== model && fold(mine) === fold(model) ? { kind: 'good', spelled: b.model_es } : { kind: 'good' };
  }
  return b.expect.some((e) => !e.also && e.next === hit.next) ? { kind: 'understood', way: b.model_es } : { kind: 'understood' };
}
