/**
 * Storage full (ARC-05): a visible message with an export button whenever a write hits the quota. The event stays
 * in memory and "Try saving again" retries it.
 */
import { downloadBackup } from '../backup/download';
import { t } from '../copy';
import { clock, events, quota, retrySaving } from './state';

export function QuotaBanner() {
  if (!quota.value) return null;
  return (
    <section class="banner banner-bad" role="alert" aria-labelledby="quota-title">
      <h2 id="quota-title">{t('store.quota_title')}</h2>
      <p>{t('store.quota_body')}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => void downloadBackup(events.value, clock.now())}>
          {t('store.quota_export')}
        </button>
        <button type="button" class="btn" onClick={() => void retrySaving()}>
          {t('store.quota_retry')}
        </button>
      </div>
    </section>
  );
}
