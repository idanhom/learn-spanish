/** The way back from a Me or Practice sub-view, with the view's heading. */
import type { ComponentChildren } from 'preact';
import { t } from '../../copy';

export function MeView({ title, children, back = 'me' }: { title: string; children: ComponentChildren; back?: 'me' | 'practice' }) {
  return (
    <section class="page me-view">
      <p class="back-link">
        <a class="link-tap" href={`#/${back}`}>{t(back === 'me' ? 'progress.back_to_me' : 'practice.back')}</a>
      </p>
      <h1>{title}</h1>
      {children}
    </section>
  );
}
