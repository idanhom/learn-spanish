/**
 * "Update ready" (ARC-03): shown only on between-exercise surfaces (Today and the session summary), never during an
 * exercise, and never applied on its own. The tap activates the waiting worker; the page reloads once into the new
 * build. `before` runs first (the session summary ends its session so nothing is lost).
 */
import { useState } from 'preact/hooks';
import { t } from '../copy';
import { applyUpdate, updateReady } from './sw-client';

export function UpdateReady({ before }: { before?: (() => Promise<void>) | undefined }) {
  const [busy, setBusy] = useState(false);
  if (!updateReady.value) return null;
  const tap = async () => {
    setBusy(true);
    await before?.();
    applyUpdate();
  };
  return (
    <section class="card update-ready" aria-label={t('update.title')}>
      <p>{t('update.ready')}</p>
      <button type="button" class="btn" disabled={busy} onClick={() => void tap()}>
        {t('update.apply')}
      </button>
    </section>
  );
}
