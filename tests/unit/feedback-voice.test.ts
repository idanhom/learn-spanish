import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { SimpleLexicon, type SimpleEntry } from '../../src/checker/lexicon';
import { promptFor, type Prompt, type PromptKey } from '../../src/checker/prompts';
import { lookup } from '../../src/copy';
import { typedAttempt } from '../../src/exercises/ladder';
import {
  FEEDBACK_STYLES, FEEDBACK_TYPES, NEARS, compose, nearOf, nearOfPrompt, promptLine, withoutReplay, withoutSaid, type FeedbackInput,
} from '../../src/exercises/voice';

const lexicon = new SimpleLexicon(JSON.parse(readFileSync('tests/golden/lexicon.json', 'utf8')) as SimpleEntry[]);
const KEYS: PromptKey[] = ['english', 'verb_person', 'verb_tense', 'article', 'number', 'register', 'missing', 'extra', 'generic'];
const base = { audio: 'está', voice: 'v-learner', notes: ['You wrote: esta'], explain: 'Estar says how someone is.' };

/** One input per feedback type and variant: every slip, every prompt key with and without what is right. */
const SAMPLES: FeedbackInput[] = [
  { type: 'correct', spanish: 'está', ...base },
  { type: 'correct', answer: 'Sound 2' },
  ...NEARS.map((near): FeedbackInput => ({ type: 'near', near, spanish: near === 'article' ? 'la mesa' : 'está', ...base })),
  ...KEYS.map((key): FeedbackInput => ({ type: 'prompt', prompt: { key }, audio: 'Hola' })),
  ...(['verb', 'noun', 'word'] as const).map((right): FeedbackInput => ({ type: 'prompt', prompt: { key: 'article', right } })),
  { type: 'prompt', prompt: { key: 'hint', text: 'Look at who is speaking.' } },
  { type: 'model', spanish: 'Me llamo Sam.', ...base },
  { type: 'model', transcript: true, spanish: 'Hola, buenos días.', ...base },
  ...NEARS.map((near): FeedbackInput => ({ type: 'model', near, spanish: 'hablo', ...base })),
  { type: 'answer', answer: 'Lupe', spanish: '¿Quién llega?', ...base },
  { type: 'meaning', answer: 'table', spanish: 'la mesa', audio: 'la mesa' },
];

describe('feedback styles carry the same correction (VOI-19, VOI-20)', () => {
  test('the samples cover every feedback type', () => {
    expect(new Set(SAMPLES.map((s) => s.type))).toEqual(new Set(FEEDBACK_TYPES));
  });

  test('Warm and Brief show the same model answer, audio, rule notes and retry for every type', () => {
    for (const s of SAMPLES) {
      const [warm, brief] = FEEDBACK_STYLES.map((style) => compose(s, style));
      const { message: _w, ...w } = warm as NonNullable<typeof warm>;
      const { message: _b, ...b } = brief as NonNullable<typeof brief>;
      expect(b, JSON.stringify(s)).toEqual(w);
      expect(w.retry).toBe(s.type === 'prompt');
    }
  });

  test('every line resolves to copy, never a raw path', () => {
    for (const s of SAMPLES) for (const style of FEEDBACK_STYLES) expect(compose(s, style).message).not.toMatch(/^(feedback|checker)\./);
    for (const k of KEYS) expect(lookup(`feedback.brief.prompts.${k}`), k).toBeDefined();
    for (const n of NEARS) expect(lookup(`feedback.warm.near.${n}`), n).toBeDefined();
  });
});

describe('the teacher voice in feedback lines (VOI-02, VOI-05, VOI-06)', () => {
  test('a correct answer is the form and its audio, with no evaluative word', () => {
    for (const style of FEEDBACK_STYLES) {
      expect(compose({ type: 'correct', spanish: 'está', audio: 'está' }, style).message).toBe('');
      expect(compose({ type: 'correct', answer: 'Lupe' }, style).message).toBe('Lupe');
    }
  });

  test('Warm near misses say what is right first; Brief shows only the form', () => {
    expect(compose({ type: 'near', near: 'accent', spanish: 'está' }, 'warm').message).toBe('Right word, one accent off:');
    expect(compose({ type: 'near', near: 'article', spanish: 'la mesa' }, 'warm').message).toBe('Right noun. Mesa takes la:');
    expect(compose({ type: 'model', near: 'person', spanish: 'hablo' }, 'warm').message).toBe('Right verb. The ending shows who:');
    for (const near of NEARS) {
      expect(compose({ type: 'near', near, spanish: 'está' }, 'warm').message, near).toMatch(/^Right /);
      expect(compose({ type: 'near', near, spanish: 'está' }, 'brief')).toMatchObject({ message: '', spanish: 'está' });
    }
    expect(compose({ type: 'prompt', prompt: { key: 'verb_person', right: 'verb' } }, 'warm').message).toBe('Right verb. Check the ending: who is doing it?');
    expect(compose({ type: 'prompt', prompt: { key: 'verb_person' } }, 'brief').message).toBe('Who is doing it?');
  });

  test('no line opens with a verdict or makes the learner the subject of an error', () => {
    for (const s of SAMPLES) {
      for (const style of FEEDBACK_STYLES) {
        const m = compose(s, style).message;
        expect(m, m).not.toMatch(/^\s*(wrong|incorrect|nope|oops|not quite|no\s*[.,!])/i);
        expect(m, m).not.toMatch(/\byou\b(\W+\w+){0,5}?\W+(wrong|mistake|mistakes|error|errors|failed|missed)\b/i);
        expect(m, m).not.toMatch(/\b(correct|great|well done|good job|perfect|excellent|awesome|nice)\b/i);
      }
    }
  });

  test('accepted slips name the slip and drop the note the line already says', () => {
    const accent = typedAttempt('adios', ['adiós'], 1, { context: 'form', lexicon });
    if (accent.outcome !== 'correct') throw new Error('accent slip should be accepted');
    const near = nearOf(accent.check.result, accent.check.notes);
    expect(near).toBe('accent');
    expect(withoutSaid(accent.check.notes, near).some((n) => n.kind === 'accent')).toBe(false);
    expect(nearOf('exact', [])).toBeUndefined();
    expect(nearOf('typo', [])).toBe('typo');
  });

  test('the general cue says "listen again" only when there is something to hear (S29)', () => {
    const generic = promptFor('gato', ['perro'], { lexicon });
    expect(generic).toMatchObject({ key: 'generic', replay: true });
    expect(promptLine(generic, 'warm')).toBe(lookup('checker.prompts.generic'));
    // A typed item with no prompt audio (a situation, a picture, a cloze): nothing replays, so the cue does not say so.
    const silent = withoutReplay(generic, undefined);
    expect(silent.replay).toBe(false);
    expect(promptLine(silent, 'warm')).toBe(lookup('checker.prompts.generic_silent'));
    expect(promptLine(silent, 'warm')).not.toMatch(/listen|hear/i);
    expect(promptLine(silent, 'brief')).toBe(lookup('feedback.brief.prompts.generic'));
    // With prompt audio the prompt is unchanged, and other cues never change.
    expect(withoutReplay(generic, '¿Cómo se llama usted?')).toEqual(generic);
    expect(withoutReplay({ key: 'missing' }, undefined)).toEqual({ key: 'missing' });
  });

  test('prompts know what is right only when one token differs', () => {
    const p = (answer: string, accepted: string[]): Prompt => promptFor(answer, accepted, { lexicon });
    expect(p('hablo', ['hablé'])).toMatchObject({ key: 'verb_tense', right: 'verb' });
    expect(p('la cuarto', ['el cuarto'])).toMatchObject({ key: 'article', right: 'noun' });
    expect(p('los libro', ['los libros'])).toMatchObject({ key: 'number', right: 'word' });
    expect(p('la cuarto grandes', ['el cuarto grande']).right).toBeUndefined();
    expect(nearOfPrompt(p('hablo', ['hablé']))).toBe('tense');
    expect(nearOfPrompt(p('gato', ['perro']))).toBeUndefined();
  });
});
