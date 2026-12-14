/**
 * One line for the sound drills (S37): when the word on this trial plays inside the carrier frame, say so, so the
 * learner listens for the last word. Nothing shows while the drill still plays bare clips.
 */
import { t } from '../copy';
import { manifest } from './load';
import { usesCarrier } from './manifest';

export function CarrierNote({ text }: { text: string }) {
  if (!usesCarrier(manifest.value, text)) return null;
  return <p class="muted">{t('audio.carrier_note')}</p>;
}
