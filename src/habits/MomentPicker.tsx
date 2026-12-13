/**
 * Pick a preset moment (MOT-24, S27), with the learner's own words optional. Used by the welcome and by `#/plan`.
 * Saving writes one `plan` event with the moment, the words (or the moment's text) and the moment's can-dos.
 */
import { useState } from 'preact/hooks';
import { append } from '../app/state';
import { course } from '../content';
import { t } from '../copy';
import { visionEvent } from './onboarding';

export interface MomentPickerProps {
  saveLabel: string;
  secondaryLabel: string;
  onSaved: () => void;
  onSecondary: () => void;
  initial?: string | undefined;
}

export function MomentPicker({ saveLabel, secondaryLabel, onSaved, onSecondary, initial }: MomentPickerProps) {
  const moments = course.moments ?? [];
  const [picked, setPicked] = useState<string | undefined>(initial);
  const [words, setWords] = useState('');
  const moment = moments.find((m) => m.id === picked);
  const save = async () => {
    if (!moment) return;
    const e = visionEvent([{ scene: words.trim() || moment.text_en, candos: moment.steps.map((s) => s.cando), moment: moment.id }]);
    if (e) await append(e);
    onSaved();
  };
  return (
    <form class="moment-picker">
      <fieldset class="moment-picks">
        <legend class="visually-hidden">{t('habits.moments_legend')}</legend>
        {moments.map((m) => (
          <label key={m.id} class="check">
            <input type="radio" name="moment" value={m.id} checked={picked === m.id} onChange={() => setPicked(m.id)} /> {m.text_en}
          </label>
        ))}
      </fieldset>
      <p class="field">
        <label for="moment-words">{t('habits.moment_words')}</label>
        <textarea id="moment-words" class="text-input" rows={2} maxLength={200} value={words} placeholder={t('habits.moment_words_hint')}
          onInput={(e) => setWords((e.target as HTMLTextAreaElement).value)} />
      </p>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary" disabled={!moment} onClick={(e) => { e.preventDefault(); void save(); }}>
          {saveLabel}
        </button>
        <button type="button" class="btn btn-quiet" onClick={onSecondary}>
          {secondaryLabel}
        </button>
      </div>
    </form>
  );
}
