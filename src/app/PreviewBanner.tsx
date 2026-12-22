/** Shown on every screen of a preview (S51), with the way out, so it is never mistaken for the real course. */
import { t } from '../copy';
import { preview, switchPreview } from './preview';

export function PreviewBanner() {
  if (!preview.value) return null;
  return (
    <section class="preview-bar" aria-label={t('preview.title')}>
      <span>{t('preview.on')}</span>
      <button type="button" class="btn btn-small" onClick={() => switchPreview(false)}>
        {t('preview.leave')}
      </button>
    </section>
  );
}
