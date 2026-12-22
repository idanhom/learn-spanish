/**
 * Delete all data: every store of `learn-spanish-data` and the preferences key, after one plain confirmation (no
 * confirmshaming, MOT-27). A backup file first is offered as a link, never pushed. The page reloads empty.
 */
import { useState } from 'preact/hooks';
import { clearPreview, store } from '../../app/state';
import { PREFS_KEY } from '../../config';
import { t } from '../../copy';
import { wipeAll } from '../../store/admin';

export function DeleteAll() {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const wipe = async () => {
    const s = store.value;
    if (!s) return;
    setBusy(true);
    await wipeAll(s);
    await clearPreview();
    try {
      globalThis.localStorage?.removeItem(PREFS_KEY);
    } catch {
      // preferences may be unavailable; nothing to remove
    }
    history.replaceState(null, '', `${location.pathname}${location.search}#/today`);
    location.reload();
  };
  return (
    <section>
      <h2>{t('settings.delete_title')}</h2>
      <p class="muted">{t('settings.delete_help')}</p>
      {!asking ? (
        <button type="button" class="btn" onClick={() => setAsking(true)}>
          {t('settings.delete')}
        </button>
      ) : (
        <div class="card confirm" role="group" aria-label={t('settings.delete_title')}>
          <p>{t('settings.delete_confirm')}</p>
          <p>
            <a href="#/backup">{t('store.quota_export')}</a>
          </p>
          <div class="btn-row">
            <button type="button" class="btn btn-danger" disabled={busy} onClick={() => void wipe()}>
              {t('settings.delete_yes')}
            </button>
            <button type="button" class="btn" onClick={() => setAsking(false)}>
              {t('settings.delete_no')}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
