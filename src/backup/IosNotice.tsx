/**
 * The iOS install explainer (ARC-09): on iOS or iPadOS in a Safari tab (not the Home Screen app) with stored
 * progress, at most weekly, say that Safari deletes a site's data after 7 days without a visit and that the Home
 * Screen app starts empty, with a one-tap transfer: copy the restore link (while it fits) or save the file.
 */
import { useEffect, useState } from 'preact/hooks';
import { readPrefs, writePrefs } from '../app/prefs';
import { clock, events } from '../app/state';
import { t } from '../copy';
import { copyLink, saveFile } from './actions';
import { iosTabNotice } from './reminder';

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function IosNotice() {
  const hasProgress = events.value.some((e) => e.type === 'review' || e.type === 'step');
  const [show] = useState(() => {
    const last = readPrefs().iosNotice;
    return iosTabNotice({ ios: isIos(), standalone: isStandalone(), hasProgress, now: clock.now(), ...(last !== undefined ? { lastShown: last } : {}) });
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (show) writePrefs({ iosNotice: clock.now() });
  }, [show]);
  if (!show || !open) return null;
  return (
    <section class="card ios-notice">
      <p>{t('backup.ios_tab')}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => void copyLink(true).then((r) => setMsg(r.copied ? t('backup.link_copied') : t('backup.too_big_for_link')))}>
          {t('backup.copy_link')}
        </button>
        <button type="button" class="btn" onClick={() => void saveFile(true).then(() => setMsg(t('backup.saved')))}>
          {t('backup.save_file')}
        </button>
        <button type="button" class="btn btn-quiet" onClick={() => setOpen(false)}>
          {t('common.close')}
        </button>
      </div>
      {msg && <p role="status" class="fb-note">{msg}</p>}
    </section>
  );
}
