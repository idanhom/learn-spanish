/**
 * The learner's name in practice conversations (S32: no longer asked in the welcome). Stored on this device in a
 * `settings` event, as the dialogue's name question stores it; empty keeps the story's default name.
 */
import { useState } from 'preact/hooks';
import { append, events } from '../../app/state';
import { LEARNER_NAME_DEFAULT } from '../../config';
import { t } from '../../copy';
import { learnerName } from '../../dialogue';
import { welcomeSettings } from '../../habits/onboarding';

export function NameSetting() {
  const current = learnerName(events.value) ?? '';
  const [name, setName] = useState(current);
  const [saved, setSaved] = useState(false);
  const save = async () => {
    const e = welcomeSettings({ name });
    if (e) await append(e);
    setSaved(true);
  };
  return (
    <form class="field" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <label for="settings-name">{t('settings.name_label')}</label>
      <p class="muted">{t('settings.name_help', { name: LEARNER_NAME_DEFAULT })}</p>
      <div class="btn-row">
        <input id="settings-name" class="text-input" type="text" value={name} maxLength={40} placeholder={LEARNER_NAME_DEFAULT} autocomplete="off"
          onInput={(e) => { setName((e.target as HTMLInputElement).value); setSaved(false); }} />
        <button type="submit" class="btn" disabled={!name.trim() || name.trim() === current}>
          {t('settings.name_save')}
        </button>
      </div>
      {saved && <p role="status" class="fb-note">{t('settings.name_saved')}</p>}
    </form>
  );
}
