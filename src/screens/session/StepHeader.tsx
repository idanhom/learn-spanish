/**
 * A step's title and its "why this works" line (MOT-15): `why_en` or the kind's default from en.json, shown on
 * first use and on tap afterwards.
 */
import { useState } from 'preact/hooks';
import { t } from '../../copy';
import type { WhyLine } from '../../planner/types';
import { EnglishText } from '../../ui/EnglishText';

export function StepHeader({ title, why }: { title: string; why?: WhyLine | undefined }) {
  const [open, setOpen] = useState(why?.open ?? false);
  const line = why ? (why.why_en ?? t(why.whyKey)) : undefined;
  return (
    <header class="step-header">
      <h2 tabIndex={-1}>{title}</h2>
      {line && open && <p class="why"><EnglishText text={line} /></p>}
      {line && !open && (
        <button type="button" class="btn btn-small btn-quiet" onClick={() => setOpen(true)}>
          {t('session.why_open')}
        </button>
      )}
    </header>
  );
}
