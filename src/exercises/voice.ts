/**
 * Feedback lines in the teacher's voice (teacher-voice "Feedback lines", S26), in two styles (VOI-20). Warm, the
 * default: a near miss names what is right, then the form (VOI-05), and a correction makes the Spanish form its
 * subject (VOI-02). Brief: the form and its audio, with no words around them. A correct answer gets the form and
 * its audio in both, never an evaluative word (VOI-06). Both styles carry the same model answer, audio, rule notes,
 * `explain_en` and retry (VOI-19): `compose` changes only `message`. Pure.
 */
import type { ComponentChildren } from 'preact';
import type { Prompt, PromptKey } from '../checker/prompts';
import type { Note } from '../checker/tokens';
import { ARTICLES } from '../checker/variants';
import { t } from '../copy';
import type { AnswerResult } from '../scheduler/grades';
import type { FeedbackView, Tone } from './api';

export type FeedbackStyle = 'warm' | 'brief';
export const FEEDBACK_STYLES: readonly FeedbackStyle[] = ['warm', 'brief'];

/** The one slip in an answer that is otherwise right (VOI-05). */
export type Near = 'accent' | 'accents' | 'accent_critical' | 'person' | 'tense' | 'article' | 'number' | 'register' | 'spelling' | 'typo';
export const NEARS: readonly Near[] = ['accent', 'accents', 'accent_critical', 'person', 'tense', 'article', 'number', 'register', 'spelling', 'typo'];

/**
 * correct: the answer is right. near: accepted with one slip. prompt: a first miss, one cue and a retry (SLA-09).
 * model: a second miss or "Show me" (MEM-08, SLA-10). answer and meaning: a missed one-tap or meaning item.
 */
export type FeedbackType = 'correct' | 'near' | 'prompt' | 'model' | 'answer' | 'meaning';
export const FEEDBACK_TYPES: readonly FeedbackType[] = ['correct', 'near', 'prompt', 'model', 'answer', 'meaning'];

const TONE: Record<FeedbackType, Tone> = { correct: 'correct', near: 'correct', prompt: 'prompt', model: 'model', answer: 'model', meaning: 'model' };

export interface FeedbackInput {
  type: FeedbackType;
  /** near and model: the slip to name first (Warm) */
  near?: Near | undefined;
  /** model: the Spanish is what was heard (dictation, decode), not an answer to produce */
  transcript?: boolean | undefined;
  /** prompt: the checker's cue */
  prompt?: Prompt | undefined;
  /** answer and meaning: the right option or gloss; correct: shown when there is no Spanish form */
  answer?: string | undefined;
  /** The Spanish form or model shown, with its clip */
  spanish?: string | undefined;
  audio?: string | undefined;
  voice?: string | undefined;
  quiet?: boolean | undefined;
  /** Rule notes from the checker and "You wrote" */
  notes?: string[] | undefined;
  /** The item's `explain_en` */
  explain?: string | undefined;
  detail?: ComponentChildren;
}

/** "la mesa" gives "Mesa" and "la", for "Right noun. Mesa takes la:". */
function articlePair(form: string | undefined): { noun: string; article: string } | null {
  const toks = (form ?? '').trim().split(/\s+/);
  const [article, noun] = toks;
  if (toks.length !== 2 || !article || !noun || !ARTICLES.has(article.toLowerCase())) return null;
  return { noun: noun.charAt(0).toUpperCase() + noun.slice(1), article: article.toLowerCase() };
}

function nearLead(near: Near, form: string | undefined): string {
  const pair = near === 'article' ? articlePair(form) : null;
  return pair ? t('feedback.warm.near.article_pair', pair) : t(`feedback.warm.near.${near}`);
}

/**
 * The general cue replays the prompt. On an item with no prompt audio (a situation, a picture, a cloze) nothing
 * can replay, so the prompt says so and the line does not ask the learner to listen (S29).
 */
export function withoutReplay(p: Prompt, promptAudio: string | undefined): Prompt {
  return p.key === 'generic' && !promptAudio ? { ...p, replay: false } : p;
}

/** The cue after a first miss. Warm names what is right when only one token differs (VOI-05); Brief asks only. */
export function promptLine(p: Prompt | undefined, style: FeedbackStyle): string {
  if (!p) return '';
  if (p.key === 'hint') return p.text ?? '';
  if (style === 'brief') return t(`feedback.brief.prompts.${p.key}`);
  if (p.key === 'generic' && p.replay === false) return t('checker.prompts.generic_silent');
  const cue = t(`checker.prompts.${p.key}`);
  return p.right ? `${t(`feedback.warm.right.${p.right}`)} ${cue}` : cue;
}

function message(i: FeedbackInput, style: FeedbackStyle): string {
  switch (i.type) {
    case 'correct':
      return i.spanish ? '' : (i.answer ?? '');
    case 'near':
      return style === 'brief' || !i.near ? '' : nearLead(i.near, i.spanish);
    case 'model':
      if (style === 'brief') return '';
      if (i.near) return nearLead(i.near, i.spanish);
      return t(i.transcript ? 'dictation.transcript' : 'feedback.warm.model');
    case 'prompt':
      return promptLine(i.prompt, style);
    case 'answer':
    case 'meaning':
      return t(`feedback.${style}.${i.type}`, { answer: i.answer ?? '' });
  }
}

export function compose(i: FeedbackInput, style: FeedbackStyle): FeedbackView {
  return {
    tone: TONE[i.type], message: message(i, style), spanish: i.spanish, audio: i.audio, voice: i.voice, quiet: i.quiet,
    notes: i.notes?.length ? i.notes : undefined, explain: i.explain, detail: i.detail, retry: i.type === 'prompt',
    ...(i.type === 'prompt' && i.prompt?.key === 'hint' ? { authored: true } : {}),
  };
}

/** The slip an accepted answer had, from the checker's result. */
export function nearOf(result: AnswerResult, notes: readonly Note[]): Near | undefined {
  switch (result) {
    case 'accent': {
      const letters = notes.reduce((n, x) => n + (x.kind === 'accent' ? x.letters.length : 0), 0);
      return letters > 1 ? 'accents' : 'accent';
    }
    case 'accent_critical':
    case 'article':
    case 'spelling':
    case 'typo':
      return result;
    default:
      return undefined;
  }
}

const PROMPT_NEAR: Partial<Record<PromptKey, Near>> = { verb_person: 'person', verb_tense: 'tense', article: 'article', number: 'number', register: 'register' };

/** The slip a missed answer had, when it differs from the model in one token whose right part is known. */
export function nearOfPrompt(p: Prompt): Near | undefined {
  return p.right ? PROMPT_NEAR[p.key] : undefined;
}

/** Checker notes the near line already says, left out in both styles so they carry the same notes. */
export function withoutSaid(notes: readonly Note[], near: Near | undefined): Note[] {
  const said = near === 'accent' || near === 'accents' ? 'accent' : near === 'article' || near === 'typo' ? near : null;
  return said ? notes.filter((n) => n.kind !== said) : [...notes];
}
