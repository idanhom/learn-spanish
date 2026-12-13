/**
 * Slow-down on request (SPE-27, LIS-21): normal, 0.85 or 0.75 with pitch kept. Hidden where slow-down is off
 * (scored listening, checks) and where the browser cannot keep pitch.
 */
import { t } from '../copy';
import { pitchSupported, rate, RATES, setRate } from './player';

const LABEL: Record<string, string> = { '1': 'audio.rate_1', '0.85': 'audio.rate_085', '0.75': 'audio.rate_075' };

/** One button that cycles normal, slower, slowest (S29); its label says the current speed and is announced. */
export function RateControl({ hidden }: { hidden?: boolean | undefined }) {
  if (hidden || !pitchSupported()) return null;
  const next = RATES[(RATES.indexOf(rate.value) + 1) % RATES.length] ?? 1;
  return (
    <span class="rate" aria-live="polite">
      <button type="button" class="btn btn-small" onClick={() => setRate(next)}>
        {t('audio.speed_is', { speed: t(LABEL[String(rate.value)] ?? 'audio.rate_1') })}
      </button>
    </span>
  );
}
