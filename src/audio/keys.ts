/**
 * Audio keys (app-architecture "Content loading"): mirrors `spanish_strings`, `item_strings` and `voiced_strings`
 * in the skill's scripts/validate_course.py, which gen_audio.py shares. A clip key is `nfc(text).trim()` of the
 * exact string the validator voices: a lexeme is `article + ' ' + es` (plus `, la <feminine>`), a cloze is voiced
 * as `text_es` with `___` replaced by `answers[0]`, a choice prompt with a blank and Spanish options is voiced with
 * the right option filled in. Strings with `{name}` are never voiced; error options are never voiced (pure).
 */
import type { Item, Unit } from '../content/types';
import { nfc, normPhrase } from '../content/text';

export type StringRole = 'lexeme' | 'audio' | 'listen' | 'produce' | 'alt' | 'meta' | 'pattern' | 'error' | 'episode' | 'pseudo' | 'trial';

export interface SpanishString {
  loc: string;
  text: string;
  role: StringRole;
}

export const audioKey = (text: string): string => nfc(text).trim();

const blank = (s: string, fillWith: string) => s.split('___').join(fillWith);

const STIMULUS_KEYS = ['stimulus_es', 'prompt_es', 'audio_es', 'text_es', 'written_es'] as const;

/** Every Spanish string of one item, as `item_strings` yields them. */
export function itemStrings(uid: string, where: string, it: Item): SpanishString[] {
  const loc = `${uid} ${where} item ${it.id}`;
  const out: SpanishString[] = [];
  const rec = it as unknown as Record<string, unknown>;
  const pseudo = 'pseudo' in it && it.pseudo === true;
  for (const key of STIMULUS_KEYS) {
    const v = rec[key];
    if (typeof v !== 'string' || !v || (it.type === 'cloze' && key === 'text_es')) continue;
    let text = blank(v, ' ');
    if (it.type === 'choice' && v.includes('___') && it.options_lang === 'es') text = blank(v, it.options[it.answer] ?? '');
    const role: StringRole = (it.type === 'sound_match' || it.type === 'stress_tap') && pseudo ? 'pseudo' : 'listen';
    out.push({ loc: `${loc} ${key}`, text, role });
  }
  if (it.type === 'choice' && it.options_lang === 'es') {
    const bad = new Set(it.error_options ?? []);
    it.options.forEach((o, i) => out.push({ loc: `${loc} option`, text: o, role: bad.has(i) ? 'error' : 'listen' }));
  }
  if (it.type === 'prequestion' && it.options_lang === 'es') for (const o of it.options) out.push({ loc: `${loc} option`, text: o, role: 'meta' });
  if (it.type === 'sound_match') for (const o of it.options_es) out.push({ loc: `${loc} option`, text: o, role: pseudo ? 'pseudo' : 'listen' });
  if (it.type === 'stress_tap') out.push({ loc: `${loc} word`, text: it.es, role: pseudo ? 'pseudo' : 'listen' });
  if (it.type === 'minimal_pair') for (const tr of it.trials) out.push({ loc: `${loc} trial`, text: tr.es, role: 'trial' });
  if ((it.type === 'cloze' || it.type === 'produce') && !(it.type === 'produce' && it.free === true)) {
    it.answers.forEach((a, i) => out.push({ loc: `${loc} answer`, text: a, role: i === 0 ? 'produce' : 'alt' }));
  }
  if (it.type === 'cloze') out.push({ loc: `${loc} completed`, text: blank(it.text_es, it.answers[0] ?? ''), role: 'listen' });
  if (it.type === 'produce') {
    out.push({ loc: `${loc} model answer`, text: it.answers[0] ?? '', role: 'produce' });
    if (it.prompt_kind === 'question_es') out.push({ loc: `${loc} prompt`, text: it.prompt, role: 'listen' });
  }
  if (it.type === 'build') {
    out.push({ loc: `${loc} target`, text: it.target_es, role: 'produce' });
    for (const d of it.distractors ?? []) out.push({ loc: `${loc} distractor`, text: d, role: 'listen' });
  }
  if (it.type === 'speak') {
    out.push({ loc: `${loc} model`, text: it.model_es, role: pseudo ? 'pseudo' : 'produce' });
    if (it.prompt_kind === 'question_es') out.push({ loc: `${loc} prompt`, text: it.prompt, role: 'listen' });
  }
  return out;
}

/** Every Spanish string of a unit, in the validator's order. */
export function spanishStrings(unit: Unit): SpanishString[] {
  const uid = unit.id;
  const out: SpanishString[] = [];
  const push = (loc: string, text: string, role: StringRole) => out.push({ loc, text, role });
  for (const lx of unit.lexicon) {
    let text = lx.article ? `${lx.article} ${lx.es}` : lx.es;
    if (lx.feminine) text += `, la ${lx.feminine}`;
    push(`${uid} lexicon ${lx.id}`, text, 'lexeme');
    if (lx.audio_es) push(`${uid} lexicon ${lx.id} audio`, lx.audio_es, 'audio');
    if (lx.example) push(`${uid} lexicon ${lx.id} example`, lx.example.es, 'listen');
    for (const c of lx.collocations ?? []) push(`${uid} lexicon ${lx.id} collocation`, c, 'meta');
  }
  push(`${uid} scene_es`, unit.scene_es ?? '', 'meta');
  for (const g of unit.grammar) g.examples.forEach((ex, i) => push(`${uid} grammar ${g.id} example ${i}`, ex.es, 'listen'));
  for (const act of unit.activities) for (const it of act.items ?? []) out.push(...itemStrings(uid, act.id, it));
  for (const it of [...unit.check.items, ...unit.check.free_response]) out.push(...itemStrings(uid, 'check', it));
  for (const d of unit.dialogues) {
    for (const n of d.nodes) {
      const loc = `${uid} dialogue ${d.id} node ${n.id}`;
      if (n.es) push(loc, n.es, 'listen');
      if (n.model_es) push(`${loc} model`, n.model_es, 'produce');
      for (const s of n.support?.scripted ?? []) push(`${loc} scripted`, s, 'produce');
      for (const s of n.support?.cued ?? []) push(`${loc} cued`, s, 'pattern');
      for (const e of n.expect ?? []) for (const p of e.patterns) push(`${loc} pattern ${e.intent}`, p, 'pattern');
    }
  }
  const ep = unit.episode;
  push(`${uid} episode title`, ep.title_es, 'meta');
  for (const sc of ep.scenes) sc.lines.forEach((ln, i) => push(`${uid} episode ${sc.id} line ${i}`, ln.es, 'episode'));
  ep.branch?.options.forEach((opt, oi) => {
    push(`${uid} episode branch option ${oi}`, opt.label_es, 'produce');
    opt.lines.forEach((ln, i) => push(`${uid} episode branch option ${oi} line ${i}`, ln.es, 'episode'));
  });
  for (const it of ep.questions) out.push(...itemStrings(uid, 'episode', it));
  for (const pk of unit.personal_kit) {
    push(`${uid} personal ${pk.id}`, pk.question_es, 'listen');
    push(`${uid} personal ${pk.id} frame`, pk.frame_es, 'produce');
  }
  (unit.deconstruction ?? []).forEach((dc, i) => push(`${uid} deconstruction ${i}`, dc.es, 'listen'));
  if (unit.prep_pack) {
    push(`${uid} prep self_intro`, unit.prep_pack.self_intro_es, 'produce');
    unit.prep_pack.questions_es.forEach((q, i) => push(`${uid} prep question ${i}`, q, 'produce'));
  }
  return out;
}

const VOICED_PRODUCE = [' model', ' scripted', ' target', ' self_intro', ' prep question', ' branch option'];

/** The strings that get a clip: everything the learner hears, plus model answers (`voiced_strings`). */
export function voicedStrings(unit: Unit): SpanishString[] {
  const seen = new Set<string>();
  const out: SpanishString[] = [];
  const phrased = new Set(unit.lexicon.filter((lx) => lx.audio_es).map((lx) => `${unit.id} lexicon ${lx.id}`));
  for (const s of spanishStrings(unit)) {
    if (s.role === 'pattern' || s.role === 'meta' || s.role === 'error' || s.loc.includes(' cued')) continue;
    // S34: a word with an audio phrase is heard in the phrase, never alone.
    if (s.role === 'lexeme' && phrased.has(s.loc)) continue;
    if (s.role === 'produce' && !VOICED_PRODUCE.some((k) => s.loc.includes(k))) continue;
    const key = audioKey(s.text);
    if (!normPhrase(key) || seen.has(key) || key.includes('{')) continue;
    seen.add(key);
    out.push({ ...s, text: key });
  }
  return out;
}
