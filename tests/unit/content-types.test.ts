/**
 * The hand-written content types mirror the skill's JSON Schemas exactly: every record lists each key of its type
 * and is compared with the schema's properties (helpers in schema-keys.ts).
 */
import { describe, expect, test } from 'vitest';
import type * as T from '../../src/content/types';
import { at, hasSkill, k, load, type Obj } from './schema-keys';

type U = T.Unit;
type Ep = T.Episode;
type Node = T.DialogueNode;

const course: [string, string[]][] = [
  ['', k<T.Course>({ schema: true, id: true, title: true, variety: true, stages: true, cast: true, voices: true, settings: true, proper_nouns: true, provenance_default: true, links: true, errands: true, moments: true })],
  ['errands', k<T.Errands>({ first_unit: true, families: true, frames: true })],
  ['moments.[]', k<T.Moment>({ id: true, text_en: true, steps: true })],
  ['moments.[].steps.[]', k<T.MomentStep>({ unit: true, cando: true, text_en: true })],
  ['stages.[]', k<T.Stage>({ id: true, level: true, milestone: true, title_en: true, units: true, checkpoint: true })],
  ['cast.[]', k<T.CastMember>({ id: true, name: true, role_en: true, register_with_learner: true, voice: true, main: true, variant: true, register_with: true, first_unit: true, extra: true })],
  ['voices.[]', k<T.Voice>({ id: true, engine: true, recipe: true, speed: true, sex: true, age: true, variant: true, status: true, audit: true })],
  ['settings.[]', k<T.Setting>({ id: true, name_es: true, image: true })],
  ['links.[]', k<T.Link>({ id: true, url: true, title: true, level: true, kind: true })],
  ['$defs.provenance', k<T.Provenance>({ source_id: true, source_url: true, creator: true, license: true, retrieved: true, dump_sha256: true, modified: true, change_note: true })],
];

const unit: [string, string[]][] = [
  ['', k<U>({ schema: true, id: true, stage: true, title: true, situation_en: true, scene_es: true, setting: true, cando: true, anchor_task: true, sessions: true, lexicon: true, grammar: true, activities: true, dialogues: true, play: true, episode: true, personal_kit: true, mission: true, check: true, prep_pack: true, deconstruction: true, glosses: true, provenance: true, review: true, form_updates: true })],
  ['cando.[]', k<T.Cando>({ id: true, text_en: true, you_en: true, skill: true, cefr: true, pcic: true, task: true })],
  ['anchor_task', k<T.AnchorTask>({ dialogue: true, goal_en: true, outcome_en: true, pass_en: true })],
  ['sessions.[]', k<T.UnitSession>({ n: true, title_en: true, min_day_gap: true })],
  ['personal_kit.[]', k<U['personal_kit'][number]>({ id: true, question_es: true, frame_es: true, en: true, register: true })],
  ['mission', k<U['mission']>({ text_en: true, log_prompt_en: true, chunks: true })],
  ['check', k<U['check']>({ items: true, free_response: true, cando_task: true, pass_ratio: true, skip: true })],
  ['check.skip', k<Required<U['check']>['skip']>({ core: true, reserve: true })],
  ['prep_pack', k<Required<U>['prep_pack']>({ cando: true, chunks: true, self_intro_es: true, questions_es: true, partner_card_en: true, debrief_en: true })],
  ['deconstruction.[]', k<Required<U>['deconstruction'][number]>({ es: true, interlinear: true, en: true, shows_en: true })],
  ['review', k<U['review']>({ spanish_reviewer: true, pedagogy_reviewer: true, native: true, voice_reviewer: true })],
  ['review.native.2', k<Obj<U['review']['native']>>({ reviewer: true, date: true })],
  ['$defs.reviewRecord.1', k<Obj<T.ReviewRecord>>({ date: true, result: true, major: true, minor: true, seeded_caught: true, report: true, text_sha: true })],
  ['form_updates.[]', k<Required<U>['form_updates'][number]>({ id: true, forms: true, note_en: true })],
  ['$defs.lexeme', k<T.Lexeme>({ id: true, kind: true, es: true, audio_es: true, audio_en: true, audio_note_en: true, article: true, pos: true, gloss_en: true, forms: true, freq_rank: true, reason: true, cognate: true, false_friend_of: true, concrete: true, image: true, set: true, confusable_with: true, variant: true, use: true, accent_critical: true, speak: true, function_en: true, source: true, session: true, cards: true, collocations: true, example: true, paradigm_unit: true, provenance: true, feminine: true, rank_exclude: true })],
  ['$defs.lexeme.example', k<Required<T.Lexeme>['example']>({ es: true, en: true })],
  ['$defs.form.1', k<Obj<T.Form>>({ f: true, t: true, p: true })],
  ['$defs.grammar', k<T.Grammar>({ id: true, kind: true, title_en: true, explanation_en: true, contrast_note_en: true, examples: true, session: true, why_en: true, essence_en: true, hard: true })],
  ['$defs.grammar.examples.[]', k<T.Grammar['examples'][number]>({ es: true, en: true, highlight: true })],
  ['$defs.activity', k<T.Activity>({ id: true, kind: true, session: true, strand: true, minutes: true, title_en: true, why_en: true, grammar: true, dialogue: true, errand: true, items: true, scenes: true })],
  ['$defs.dialogue', k<T.Dialogue>({ id: true, kind: true, two_way: true, title_en: true, goal_en: true, setup_en: true, success: true, partner: true, start: true, nodes: true, glosses: true, card: true })],
  ['$defs.dialogue.card.[]', k<T.CardWord>({ es: true, gloss_en: true, image: true })],
  ['$defs.dialogue.success.[]', k<T.Dialogue['success'][number]>({ id: true, text_en: true })],
  ['$defs.dialogueNode', k<Node>({ id: true, speaker: true, es: true, en: true, register: true, negotiation: true, next: true, learner: true, expect: true, support: true, model_es: true, on_unclear: true, on_english: true, end: true, targets: true, wrong_register: true })],
  ['$defs.dialogueNode.expect.[]', k<T.Expect>({ intent: true, patterns: true, sets: true, next: true, feedback_en: true, requires: true })],
  ['$defs.dialogueNode.support', k<Required<Node>['support']>({ scripted: true, cued: true })],
  ['$defs.episode', k<Ep>({ id: true, title_es: true, setting: true, characters: true, picture_supported: true, answers_previous_en: true, recap_en: true, prediction: true, scenes: true, branch: true, questions: true, open_question_en: true, glosses: true })],
  ['$defs.episode.prediction', k<Ep['prediction']>({ question_en: true, options: true, answer: true, carriers: true })],
  ['$defs.episode.scenes.[]', k<T.Scene>({ id: true, image: true, caption_en: true, lines: true })],
  ['$defs.episode.branch', k<Required<Ep>['branch']>({ after_scene: true, prompt_en: true, options: true })],
  ['$defs.episode.branch.options.[]', k<Required<Ep>['branch']['options'][number]>({ label_es: true, register: true, lines: true, targets: true })],
  ['$defs.line', k<T.Line>({ speaker: true, es: true, en: true, register: true, to: true, variant: true, image: true })],
];

describe('content types mirror the schemas', () => {
  test.skipIf(!hasSkill).each(course)('course.schema.json %s', (path, keys) => {
    expect(keys).toEqual(at(load('course.schema.json'), path));
  });
  test.skipIf(!hasSkill).each(unit)('unit.schema.json %s', (path, keys) => {
    expect(keys).toEqual(at(load('unit.schema.json'), path));
  });
});
