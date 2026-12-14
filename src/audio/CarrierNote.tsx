/**
 * One short note for the sound drills (S37): when the word on this trial plays inside the carrier frame, say so,
 * so the learner listens for the last word. It glosses the frame once, says that a small word sounds strong only
 * because it is being named, and, for invented words, that the voice calling them "la palabra" does not make them
 * real (Spanish review 2026-12-14). Nothing shows while the drill still plays bare clips.
 */
import { t } from '../copy';
import { manifest } from './load';
import { usesCarrier } from './manifest';

export function CarrierNote({ text, invented = false }: { text: string; invented?: boolean | undefined }) {
  if (!usesCarrier(manifest.value, text)) return null;
  return (
    <p class="muted">
      {t('audio.carrier_note')} {t('audio.carrier_small')}
      {invented ? ` ${t('audio.carrier_invented')}` : ''}
    </p>
  );
}
