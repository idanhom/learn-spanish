/**
 * `#/restore` (ARC-11, ARC-12): a restore link's payload was read from the fragment before the first render and is
 * held in memory only (`restorePayload`); the URL already shows `#/restore`. The import waits for the store, then
 * offers merge or replace with the 7-day undo. The payload is dropped once used.
 */
import { restorePayload, store } from '../app/state';
import { ImportPanel } from '../backup/ImportPanel';
import { t } from '../copy';

export function RestoreScreen() {
  const payload = restorePayload.value;
  return (
    <section class="page">
      <h1>{t('backup.restore_title')}</h1>
      {!payload && (
        <p>
          {t('backup.restore_none')} <a href="#/backup">{t('backup.title')}</a>
        </p>
      )}
      {payload && !store.value && <p aria-busy="true">{t('today.loading')}</p>}
      {payload && store.value && (
        <>
          <p>{t('backup.restore_intro')}</p>
          <ImportPanel payload={payload} />
        </>
      )}
    </section>
  );
}
