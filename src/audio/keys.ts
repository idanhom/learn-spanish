/**
 * Audio keys (app-architecture "Content loading"): mirrors `spanish_strings`, `item_strings` and `voiced_strings`
 * in the skill's scripts/validate_course.py, which gen_audio.py shares. A clip key is `nfc(text).trim()` of the
 * exact string the validator voices: a lexeme is `article + ' ' + es` (plus `, la <feminine>`), a cloze is voiced
 * as `text_es` with `___` replaced by `answers[0]`, a choice prompt with a blank and Spanish options is voiced with
 * the right option filled in. A string with `{name}` is voiced with the default name (*Sam*) in its place; a string
 * with any other slot and an error option are never voiced (pure).
 */
import { LEARNER_NAME_DEFAULT } from '../config';
import type { Item, Unit } from '../content/types';
import { nfc, normPhrase } from '../content/text';
import { voicedText, type PhraseTable } from './phrases';

export type StringRole = 'lexeme' | 'audio' | 'listen' | 'produce' | 'alt' | 'meta' | 'pattern' | 'error' | 'episode' | 'pseudo' | 'trial';

export interface SpanishString {
  loc: string;
  text: string;
  role: StringRole;
  /** Who says it, for a line of the story or a conversation: a cast id, `learner` or `narrator` */
  speaker?: string;
}

export const audioKey = (text: string): string => nfc(text).trim();

/** The text a `{name}` line is voiced as: the default name stands where the learner's name goes. */
export const withDefaultName = (text: string): string => text.split('{name}').join(LEARNER_NAME_DEFAULT);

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
  if (it.type === 'sound_match') {
    const invented = new Set(it.pseudo_options ?? []);
    it.options_es.forEach((o, i) => out.push({ loc: `${loc} option`, text: o, role: pseudo || invented.has(i) ? 'pseudo' : 'listen' }));
  }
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
  const push = (loc: string, text: string, role: StringRole, speaker?: string) => out.push(speaker ? { loc, text, role, speaker } : { loc, text, role });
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
    // Shown, not said: the learner hears a card word in the lines that use it (S42).
    for (const entry of d.card ?? []) push(`${uid} dialogue ${d.id} card`, entry.es, 'meta');
    for (const n of d.nodes) {
      const loc = `${uid} dialogue ${d.id} node ${n.id}`;
      if (n.es) push(loc, n.es, 'listen', n.speaker);
      if (n.model_es) push(`${loc} model`, n.model_es, 'produce', n.learner ? 'learner' : undefined);
      for (const s of n.support?.scripted ?? []) push(`${loc} scripted`, s, 'produce', n.learner ? 'learner' : undefined);
      for (const s of n.support?.cued ?? []) push(`${loc} cued`, s, 'pattern');
      for (const e of n.expect ?? []) for (const p of e.patterns) push(`${loc} pattern ${e.intent}`, p, 'pattern');
    }
  }
  for (const sc of unit.play?.scenes ?? []) {
    // A playable scene (S48) is talk: its lines and options have the voices of a conversation.
    for (const b of sc.beats) {
      const loc = `${uid} dialogue ${sc.id} node ${b.id}`;
      if (b.kind === 'line') push(loc, b.es, 'listen', b.speaker);
      if (b.kind === 'item') out.push(...itemStrings(uid, sc.id, b.item));
      if (b.kind !== 'ask') continue;
      push(`${loc} model`, b.model_es, 'produce', 'learner');
      for (const o of b.options ?? []) push(`${loc} scripted`, o, 'produce', 'learner');
      for (const e of b.expect) for (const p of e.patterns) push(`${loc} pattern`, p, 'pattern');
    }
  }
  const ep = unit.episode;
  push(`${uid} episode title`, ep.title_es, 'meta');
  for (const sc of ep.scenes) sc.lines.forEach((ln, i) => push(`${uid} episode ${sc.id} line ${i}`, ln.es, 'episode', ln.speaker));
  ep.branch?.options.forEach((opt, oi) => {
    push(`${uid} episode branch option ${oi}`, opt.label_es, 'produce');
    opt.lines.forEach((ln, i) => push(`${uid} episode branch option ${oi} line ${i}`, ln.es, 'episode', ln.speaker));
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

/**
 * What the audio generator is given beside the units: the phrase table, and whether carrier phrases are voiced yet.
 * With a plan the functions below list what is voiced (a table text as its phrase, by `voicedText`); without one they
 * list what the renderers ask the player for, which the player resolves through the same table.
 */
export interface VoicePlan {
  table: PhraseTable;
  withCarrier?: boolean | undefined;
}

/** Every use of a string that gets a clip, in file order: what the learner hears, plus model answers. */
function voiced(unit: Unit, plan?: VoicePlan): SpanishString[] {
  const out: SpanishString[] = [];
  const phrased = new Set(unit.lexicon.filter((lx) => lx.audio_es && lx.kind !== 'word').map((lx) => `${unit.id} lexicon ${lx.id}`));
  for (const s of spanishStrings(unit)) {
    // The written word of a sound match is shown, never played.
    if (s.loc.endsWith(' written_es')) continue;
    if (s.role === 'pattern' || s.role === 'meta' || s.role === 'error' || s.loc.includes(' cued')) continue;
    // A chunk with an audio phrase is heard in it. A word is always voiced itself, in the carrier (S47); its phrase is a second clip.
    if (s.role === 'lexeme' && phrased.has(s.loc)) continue;
    if (s.role === 'produce' && !VOICED_PRODUCE.some((k) => s.loc.includes(k))) continue;
    // A line with the learner's name is voiced once, with the default name (open item 18a); other slots are not voiced.
    const key = audioKey(withDefaultName(s.text));
    if (!normPhrase(key) || key.includes('{')) continue;
    out.push({ ...s, text: plan ? voicedText(plan.table, key, plan.withCarrier) : key });
  }
  return out;
}

/** The texts that get a clip, each once, at its first use (`voiced_strings`). */
export function voicedStrings(unit: Unit, plan?: VoicePlan): SpanishString[] {
  const seen = new Set<string>();
  return voiced(unit, plan).filter((s) => !seen.has(s.text) && seen.add(s.text));
}

export const LEARNER_CLIP_VOICE = 'v-learner';

/**
 * The voice a use needs a clip in, or undefined when any clip of the text will do (the skill's `speaker_voice`):
 * the cast voice of the speaker of a story line or a partner line; `v-learner` for a story line the learner says
 * and for the model and scripted lines of a learner turn (their `speaker` is `learner`).
 */
export function requiredVoice(use: { speaker?: string | undefined }, cast: readonly { id: string; voice: string }[]): string | undefined {
  if (use.speaker === 'learner') return LEARNER_CLIP_VOICE;
  return use.speaker ? cast.find((c) => c.id === use.speaker)?.voice : undefined;
}

export interface VoicedUse extends SpanishString {
  /** The voice this use needs a clip in; undefined: any clip of the text */
  voice?: string;
}

/**
 * Every use of a voiced string with the voice it needs (the skill's `voiced_uses`, audio.md "The clip key"): every
 * use counts, not the first use of a text, so a line someone says has a clip in that speaker's voice even when its
 * text was used earlier as an example or a decode item (feedback 143).
 */
export function voicedUses(unit: Unit, cast: readonly { id: string; voice: string }[], plan?: VoicePlan): VoicedUse[] {
  return voiced(unit, plan).map((s) => {
    const voice = requiredVoice(s, cast);
    return voice ? { ...s, voice } : { ...s };
  });
}
