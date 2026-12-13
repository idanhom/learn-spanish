/**
 * Slow-down on request (SPE-27, LIS-21): normal, 0.85 or 0.75 with pitch kept. Hidden where slow-down is off
 * (scored listening, checks) and where the browser cannot keep pitch.
 */
import { t } from '../copy';
import { pitchSupported, rate, RATES, setRate } from './player';

const LABEL: Record<string, string> = { '1': 'audio.rate_1', '0.85': 'audio.rate_085', '0.75': 'audio.rate_075' };

export function RateControl({ hidden }: { hidden?: boolean | undefined }) {
  if (hidden || !pitchSupported()) return null;
  return (
    <div class="rate" role="group" aria-label={t('audio.speed')}>
      {RATES.map((r) => (
        <button key={r} type="button" class="btn btn-small" aria-pressed={rate.value === r} onClick={() => setRate(r)}>
          {t(LABEL[String(r)] ?? 'audio.rate_1')}
        </button>
      ))}
    </div>
  );
}
