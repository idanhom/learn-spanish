/**
 * Typed meaning recall (mechanics "English meaning recall"): `audio_meaning` plays the clip only, `text_meaning`
 * shows the Spanish text (audio in feedback); the learner types the English meaning. Correct (Good) on any gloss
 * part or a near miss of 5 letters or more; otherwise the full gloss with the audio, Again, no retry, and
 * "My answer is right" is offered.
 */
import { useState } from 'preact/hooks';
import { checkMeaning } from '../../checker/meaning';
import { t } from '../../copy';
import type { RendererProps } from '../api';
import { SpanishField } from '../SpanishField';
import { Stimulus } from '../Stimulus';
import { lexemeAudio, lexemeText } from '../texts';
import { trialLexeme } from './lexeme';

export function MeaningTyped({ api }: RendererProps) {
  const lx = trialLexeme(api);
  const [value, setValue] = useState('');
  const [done, setDone] = useState(false);
  if (!lx) return null;
  const textCard = api.trial.kind === 'intro_meaning_text' || api.trial.direction === 'text_meaning';
  // S34: a word heard inside its phrase is also shown, so the card asks about one word, not the phrase.
  const text = lexemeText(lx);
  const audio = lexemeAudio(lx);
  const hidden = !textCard && !lx.audio_es;

  const submit = (skip = false) => {
    if (done || (!skip && !value.trim())) return;
    const r = skip ? { correct: false, rating: 1 as const } : checkMeaning(value, lx.gloss_en);
    api.say({ type: r.correct ? 'correct' : 'meaning', answer: lx.gloss_en, spanish: text, audio });
    const check = skip ? 'skip' : r.correct ? ('typo' in r && r.typo ? 'typo' : 'exact') : 'wrong';
    api.settle({ rating: r.rating, attempts: 1, hinted: false, check, answer: skip ? undefined : value, captions: !hidden, typed: !skip });
    setDone(true);
  };

  return (
    <div class="item item-meaning">
      <p class="prompt">{t('exercise.type_meaning')}</p>
      <Stimulus api={api} text={text} audio={textCard ? null : audio} hidden={hidden} answered={done} autoPlay={!textCard} />
      <SpanishField english value={value} onInput={setValue} onSubmit={() => submit()} label={t('exercise.meaning_label')} disabled={done} />
      {!done && (
        <div class="btn-row">
          <button type="button" class="btn btn-primary" disabled={!value.trim()} onClick={() => submit()}>
            {t('exercise.check')}
          </button>
          <button type="button" class="btn btn-quiet" onClick={() => submit(true)}>
            {t('common.show_me')}
          </button>
        </div>
      )}
    </div>
  );
}
