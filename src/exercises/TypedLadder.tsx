/**
 * A typed Spanish answer with the full feedback ladder (MEM-08, SLA-09, GRM-11): first wrong attempt, one prompt
 * that names the feature and keeps the answer hidden, then a retry; second wrong attempt or "Show me", the full
 * model as text with audio and `explain_en`. A used hint caps the rating at Hard. Shared by cloze, produce, spot
 * the word, form recall and fix cards. Lines follow the feedback style: in Warm, an accepted slip or a second miss
 * with one wrong token names what is right first (VOI-05).
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { LEARNER_VOICE } from '../audio/manifest';
import { promptFor } from '../checker/prompts';
import { t } from '../copy';
import { Foot } from '../ui/Foot';
import type { RendererProps } from './api';
import { typedAttempt } from './ladder';
import { notesText } from './notes';
import { SpanishField } from './SpanishField';
import { answerAudio } from './texts';
import { nearOf, nearOfPrompt, withoutReplay, withoutSaid } from './voice';
import { EnglishText } from '../ui/EnglishText';

export interface TypedLadderProps extends RendererProps {
  accepted: readonly string[];
  context: 'form' | 'meaning';
  /** The model shown after a miss (MEM-08) */
  model: string;
  /** Clip text of the model, if it differs from `model` */
  modelAudio?: string | undefined;
  /** The model may have no clip (a learner's own sentence): show nothing instead of "No audio yet" */
  quietAudio?: boolean | undefined;
  explain?: string | undefined;
  hint?: string | undefined;
  /** Replayed with the generic prompt ("Hear the prompt again") */
  promptAudio?: string | undefined;
  label?: string | undefined;
  before?: ComponentChildren;
  after?: ComponentChildren;
  /** Captions were shown before answering (false for a dictation-like item) */
  captions?: boolean | undefined;
}

export function TypedLadder(p: TypedLadderProps) {
  const { api } = p;
  const { trial, env } = api;
  const [value, setValue] = useState('');
  const [attempt, setAttempt] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);
  const [hintShown, setHintShown] = useState(trial.hinted === true && p.hint !== undefined);
  const [confused, setConfused] = useState<string | undefined>(undefined);
  const hinted = hintShown || trial.hinted === true;
  const hintsAllowed = trial.hints !== false && !env.check;
  const glossOf = (form: string) => {
    const id = env.lexicon?.lexemesOf(form)[0];
    return (id && env.lexicon?.lexeme(id)?.gloss_en) || '';
  };
  const audio = p.modelAudio ?? p.model;
  // Model answers are the learner's lines: v-learner when that clip exists (app-architecture "Audio").
  const voice = LEARNER_VOICE;
  const captions = p.captions ?? true;

  // One attempt in the skip-ahead test (S45): a miss shows the answer at once.
  const showModel = (answer: string | undefined, check: string, attempts: 1 | 2, confusedWith?: string) => {
    const near = answer ? nearOfPrompt(promptFor(answer, p.accepted, { lexicon: env.lexicon ?? undefined })) : undefined;
    api.say({
      type: 'model', near, spanish: p.model, audio, quiet: p.quietAudio, voice, explain: p.explain, notes: answer ? [t('exercise.you_wrote', { answer })] : undefined,
    });
    api.settle({ rating: 1, attempts, hinted, check, answer, captions, typed: answer !== undefined, confusedWith: confusedWith ?? confused });
    setDone(true);
  };

  const submit = () => {
    if (done || !value.trim()) return;
    const step = typedAttempt(value, p.accepted, attempt, {
      context: p.context, lexicon: env.lexicon ?? undefined, targets: trial.targets, hint_en: hintsAllowed ? p.hint : undefined, hinted,
    });
    if (step.outcome === 'correct') {
      const near = nearOf(step.check.result, step.check.notes);
      const notes = notesText(withoutSaid(step.check.notes, near), glossOf, env.seen);
      const matched = step.check.matched;
      const heard = answerAudio(matched, p.model, audio, p.accepted);
      api.say({ type: near ? 'near' : 'correct', near, spanish: matched ?? p.model, audio: heard, quiet: p.quietAudio, voice, notes, explain: p.explain });
      api.settle({
        rating: step.rating, attempts: step.attempts, hinted, check: step.check.result, answer: value, spelling: step.check.spelling,
        confusedWith: confused, captions, typed: true,
      });
      setDone(true);
      return;
    }
    if (step.outcome === 'prompt' && !env.single) {
      setConfused(step.check.confusedWith);
      const notes = notesText(step.check.notes, glossOf, env.seen);
      const prompt = withoutReplay(step.prompt, p.promptAudio);
      api.say({ type: 'prompt', prompt, audio: prompt.replay ? p.promptAudio : undefined, notes });
      setAttempt(2);
      return;
    }
    showModel(value, 'wrong', step.attempts, step.check.confusedWith);
  };

  return (
    <div class="typed">
      {hintShown && p.hint && <p class="hint"><EnglishText text={p.hint} /></p>}
      <SpanishField
        value={value}
        onInput={setValue}
        onSubmit={submit}
        label={p.label ?? t('exercise.answer_label')}
        disabled={done}
        before={p.before}
        after={p.after}
      />
      {!done && (
        <>
          <Foot>
            <button type="button" class="btn btn-primary" disabled={!value.trim()} onClick={submit}>
              {t('exercise.check')}
            </button>
          </Foot>
          <div class="btn-row">
            {hintsAllowed && p.hint && !hintShown && (
              <button type="button" class="btn" onClick={() => setHintShown(true)}>
                {t('common.hint')}
              </button>
            )}
            <button type="button" class="btn btn-quiet" onClick={() => showModel(undefined, 'skip', attempt)}>
              {t(env.single ? 'common.dont_know' : 'common.show_me')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
