/**
 * `#/about` (S6, S24, SLA-22, ARC-02, APP-16): what the app is, the native-review notice while any unit's
 * `review.native` is pending or waived, the time to B1 as a range of total hours with its basis (never a date, never under
 * 350 hours), and the privacy summary: no account, nothing leaves the device, and why the app keeps no secrets on a
 * shared github.io origin.
 */
import { units } from '../app/state';
import { t } from '../copy';
import { nativeNoticeKey } from '../content/native';
import type { Unit } from '../content/types';

/** S6: shown on About and Credits while any unit lacks a native speaker's signature (and while units load). */
export function NativeNotice({ units: us }: { units: readonly Unit[] | null }) {
  const key = nativeNoticeKey(us);
  if (key === null) return null;
  return (
    <p class="note-block notice" role="note">
      {t(key)}
    </p>
  );
}

export function AboutScreen() {
  return (
    <section class="page about">
      <h1>{t('about.title')}</h1>
      <p>{t('about.what')}</p>
      <NativeNotice units={units.value} />
      <h2>{t('about.time_title')}</h2>
      <p>{t('about.time_range')}</p>
      <p class="muted">{t('about.time_basis')}</p>
      <h2>{t('about.privacy_title')}</h2>
      <p>
        <strong>{t('about.privacy_line')}</strong>
      </p>
      <ul class="plain-list">
        <li>{t('about.privacy_storage')}</li>
        <li>{t('about.privacy_recordings')}</li>
        <li>{t('about.privacy_none')}</li>
        <li>{t('about.privacy_origin')}</li>
        <li>{t('about.privacy_links')}</li>
      </ul>
      <p>
        <a class="link-tap" href="#/credits">{t('credits.title')}</a>
      </p>
      <p class="muted">{t('about.version', { v: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0' })}</p>
    </section>
  );
}
