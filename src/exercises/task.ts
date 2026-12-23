/**
 * What the learner does on an exercise, said in one fixed place above it (S53): one of five kinds and one line. The
 * words are `exercise.task` in en.json. "Listen" in a line means that something plays before the answer. Pure.
 */
import type { Item } from '../content/types';
import type { Trial } from '../planner/types';

export const TASK_KINDS = ['new', 'listen', 'pick', 'type', 'say'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface Task {
  kind: TaskKind;
  /** Key under `exercise.task.how` */
  how: string;
}

const task = (kind: TaskKind, how: string): Task => ({ kind, how });

function itemTask(item: Item): Task {
  switch (item.type) {
    case 'prequestion':
      return task('pick', 'guess');
    case 'choice':
      if (item.audio_es !== undefined) return task('pick', 'hear_pick');
      return task('pick', item.prompt_es?.includes('___') ? 'pick_gap' : 'pick');
    case 'structured_input':
    case 'mystery':
      return task('pick', 'hear_pick');
    case 'cloze':
      return task('type', 'type_gap');
    case 'build':
      return task('pick', 'tiles');
    case 'produce':
      if (item.free) return task('type', 'type_own');
      return task('type', item.prompt_kind === 'question_es' ? 'hear_type_answer' : 'type_spanish');
    case 'speak':
      if (item.prompt_kind === 'repeat' || item.pseudo) return task('say', 'hear_say');
      if (item.prompt_kind === 'personal') return task('say', 'say_own');
      return task('say', item.prompt_kind === 'question_es' ? 'hear_say_answer' : 'say');
    case 'dictation':
      return task('type', 'hear_type');
    case 'minimal_pair':
      return task('pick', 'hear_pick_same');
    case 'stress_tap':
      return task('pick', item.audio_first ? 'hear_stress' : 'stress');
    case 'sound_match':
      return task('pick', 'sounds');
    case 'decode':
      if (item.task === 'spot_word') return task('type', 'hear_type_gap');
      return task('listen', item.task === 'count_words' ? 'count' : item.task === 'mark_boundaries' ? 'boundaries' : 'linking');
  }
}

/** The task of a trial, or null for a trial that shows nothing (a card whose content is gone). */
export function taskOf(t: Trial): Task | null {
  if (t.item) return itemTask(t.item);
  switch (t.kind) {
    case 'present':
      return task('new', 'new');
    case 'intro_recognition':
      return task('pick', 'hear_pick_meaning');
    case 'intro_meaning_audio':
      return task('type', 'hear_type_english');
    case 'intro_meaning_text':
      return task('type', 'type_english');
    case 'intro_form':
      return task('type', 'type_spanish');
    case 'contrast':
      return task('pick', 'hear_pick_word');
    case 'card':
      switch (t.direction) {
        case 'fix':
          return task('type', 'fix');
        case 'audio_meaning':
          return t.format === 'recognition' ? task('pick', 'hear_pick_meaning') : task('type', 'hear_type_english');
        case 'text_meaning':
          return t.format === 'recognition' ? task('pick', 'pick_meaning') : task('type', 'type_english');
        case 'en_es_typed':
        case 'image_es':
          return task('type', 'type_spanish');
        case 'en_es_spoken':
          return task('say', 'say_then_type');
        default:
          return null;
      }
    default:
      return null;
  }
}
