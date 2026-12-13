/** The way back from a Me sub-view, with the view's heading. */
import type { ComponentChildren } from 'preact';
import { t } from '../../copy';

export function MeView({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <section class="page me-view">
      <p>
        <a href="#/me">{t('progress.back_to_me')}</a>
      </p>
      <h1>{title}</h1>
      {children}
    </section>
  );
}
