/**
 * Voice check (SPE-03): names the local Spanish voice the picker chose for learner-typed text, or says there is
 * none. The learner types something to hear it; the app never speaks course text this way (SPE-02).
 */
import { useEffect, useState } from 'preact/hooks';
import { t } from '../../copy';
import { HearIt } from '../../voices/HearIt';
import { localVoice } from '../../voices/speak';

export function VoiceCheck() {
  const [voice, setVoice] = useState<string | null | undefined>(undefined);
  const [text, setText] = useState('');
  useEffect(() => {
    void localVoice().then((v) => setVoice(v ? `${v.name} (${v.lang})` : null));
  }, []);
  return (
    <fieldset>
      <legend>{t('settings.voice_title')}</legend>
      <p class="muted">{t('settings.voice_help')}</p>
      {voice === undefined ? null : <p>{voice ? t('settings.voice_is', { voice }) : t('voices.no_voice')}</p>}
      {voice && (
        <p class="field">
          <label for="voice-text">{t('settings.voice_try')}</label>
          <input id="voice-text" class="text-input" type="text" lang="es-MX" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck={false} value={text} onInput={(e) => setText((e.target as HTMLInputElement).value)} />
          <HearIt text={text} />
        </p>
      )}
    </fieldset>
  );
}
