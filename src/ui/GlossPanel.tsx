/**
 * The gloss shown under a tapped token (APP-07, story player step 3): the form, its lemma, `gloss_en` with tense
 * and person from the form's tags, a note (chunk function, later unit), and the word's own clip.
 */
import { PlayButton } from '../audio/PlayButton';
import { t } from '../copy';
import type { GlossInfo } from './segments';

export function GlossPanel({ info, onClose }: { info: GlossInfo; onClose: () => void }) {
  return (
    <div class="gloss" lang="en">
      <p class="gloss-head">
        <strong lang="es-MX">{info.head}</strong>
        {info.lemma && <span class="muted"> {info.lemma}</span>}
      </p>
      <p>
        {info.gloss}
        {info.tags && <span class="muted"> ({info.tags})</span>}
      </p>
      {info.note && <p class="muted">{info.note}</p>}
      <div class="btn-row">
        {info.audio && <PlayButton text={info.audio} quiet label={t('audio.play_word')} />}
        <button type="button" class="btn btn-small" onClick={onClose}>
          {t('common.close')}
        </button>
      </div>
    </div>
  );
}
