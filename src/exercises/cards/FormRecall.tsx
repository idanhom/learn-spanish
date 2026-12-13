/**
 * Form recall (mechanics "Cards from the lexicon"): `en_es_typed` shows the English gloss (and the image if any)
 * and asks for the Spanish with its article for nouns; `image_es` shows the image only; `en_es_spoken` asks to say
 * it aloud first, then type it (the typed answer is graded, the spoken part is a `production` event); the
 * introduction's in-session form recall grades no card. Typed-Spanish checker in a form-recall context, full ladder.
 */
import { useState } from 'preact/hooks';
import { t } from '../../copy';
import { formAnswers } from '../../planner/intro';
import type { RendererProps } from '../api';
import { Picture } from '../Picture';
import { lexemeAudio } from '../texts';
import { TypedLadder } from '../TypedLadder';
import { trialLexeme } from './lexeme';

export function FormRecall({ api }: RendererProps) {
  const lx = trialLexeme(api);
  const dir = api.trial.direction;
  const [said, setSaid] = useState(dir !== 'en_es_spoken');
  if (!lx) return null;
  const imageOnly = dir === 'image_es' && lx.image !== undefined;
  const accepted = formAnswers(lx);
  const model = accepted[0] ?? lx.es;

  return (
    <div class="item item-form">
      <p class="prompt">{t('exercise.say_spanish')}</p>
      {lx.image && <Picture image={lx.image} alt={lx.gloss_en} />}
      {!imageOnly && <p class="meaning meaning-big">{lx.gloss_en}</p>}
      {lx.article && <p class="muted">{t('exercise.with_article')}</p>}
      {!said ? (
        <div class="btn-row">
          <p>{t('speak.say_aloud')}</p>
          <button type="button" class="btn btn-primary" onClick={() => {
            void api.write({ type: 'production', item: api.trial.card ?? lx.id, mode: 'spoken', self: null, rehearsal: false, free: false, mic: false });
            setSaid(true);
          }}>
            {t('speak.said_it')}
          </button>
        </div>
      ) : (
        <TypedLadder api={api} accepted={accepted} context="form" model={model} modelAudio={lexemeAudio(lx)} explain={lx.function_en} />
      )}
    </div>
  );
}
