/**
 * The gloss shown under a tapped token (APP-07, story player step 3): the form, its lemma, `gloss_en` with tense
 * and person from the form's tags, a note (chunk function, later unit), and the word's own clip.
 */
import { useEffect } from 'preact/hooks';
import { PlayButton } from '../audio/PlayButton';
import { t } from '../copy';
import { loadManifest, manifest } from '../audio/load';
import { audioStatus } from '../audio/manifest';
import type { GlossInfo } from './segments';
import { EnglishText } from './EnglishText';

export function GlossPanel({ info, onClose }: { info: GlossInfo; onClose: () => void }) {
  useEffect(() => void loadManifest(), []);
  const form = info.form?.toLocaleLowerCase('es');
  const clip = form && audioStatus(manifest.value, form) === 'clip' ? form : info.audio;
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
      {info.note && <p class="muted"><EnglishText text={info.note} /></p>}
      <div class="btn-row">
        {clip && <PlayButton key={clip} text={clip} quiet label={t('audio.play_named', { word: clip })} />}
        <button type="button" class="btn btn-small" onClick={onClose}>
          {t('common.close')}
        </button>
      </div>
    </div>
  );
}
