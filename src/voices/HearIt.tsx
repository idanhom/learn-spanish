/**
 * "Hear it" for text the learner typed (SPE-02): spoken by a local voice from the picker. With no usable voice,
 * the note "No offline Spanish voice on this device" replaces the sound.
 */
import { useState } from 'preact/hooks';
import { t } from '../copy';
import { speakTyped } from './speak';

export function HearIt({ text, label }: { text: string; label?: string | undefined }) {
  const [state, setState] = useState<'idle' | 'speaking' | 'no_voice'>('idle');
  if (!text.trim()) return null;
  const hear = async () => {
    setState('speaking');
    const r = await speakTyped(text);
    setState(r === 'no_voice' ? 'no_voice' : 'idle');
  };
  return (
    <span class="hear-it">
      <button type="button" class="btn btn-small" disabled={state === 'speaking'} onClick={() => void hear()}>
        {label ?? t('voices.hear_it')}
      </button>
      {state === 'no_voice' && <span class="note" role="status">{t('voices.no_voice')}</span>}
    </span>
  );
}
