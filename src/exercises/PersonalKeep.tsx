/**
 * Keep a personal answer (mechanics "speak", `personal`; MTH-16): the learner may type what they said, which goes
 * into the personal script as a `kit` event (a personal entry, backed up only on request), and hear it through a
 * local voice (SPE-02: learner-typed text only).
 */
import { useState } from 'preact/hooks';
import { t } from '../copy';
import { HearIt } from '../voices/HearIt';
import type { TrialApi } from './api';
import { SpanishField } from './SpanishField';

export function PersonalKeep({ api, question }: { api: TrialApi; question: string }) {
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState(false);
  const save = async () => {
    if (!value.trim() || saved) return;
    await api.write({ type: 'kit', question, text: value.trim() });
    setSaved(true);
  };
  return (
    <div class="card personal-keep">
      <p class="muted">{t('voices.keep_intro')}</p>
      <SpanishField value={value} onInput={setValue} onSubmit={() => void save()} label={t('exercise.answer_label')} disabled={saved} />
      <div class="btn-row">
        {!saved && (
          <button type="button" class="btn" disabled={!value.trim()} onClick={() => void save()}>
            {t('voices.keep')}
          </button>
        )}
        {saved && <p class="fb-note" role="status">{t('speak.kit_saved')}</p>}
        <HearIt text={value} />
      </div>
    </div>
  );
}
