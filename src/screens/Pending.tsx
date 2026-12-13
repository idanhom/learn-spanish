/** Screens a later part builds (the first-launch welcome) show this placeholder. */
import { t } from '../copy';

export function Pending({ title }: { title?: string | undefined }) {
  return (
    <section>
      {title && <h1>{title}</h1>}
      <p>{t('shell.not_built')}</p>
    </section>
  );
}
