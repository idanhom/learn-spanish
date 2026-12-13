/**
 * "How this app tries to motivate you" (MOT-15, MOT-26, MOT-27): the principles in plain words, and the "why this
 * works" line of every activity kind, the same lines each step shows on first use.
 */
import { t } from '../../copy';

const PRINCIPLES = ['weekly', 'minimum', 'welcome', 'no_streaks', 'candos', 'done', 'switches', 'reminders'] as const;
const KINDS = [
  'prequestions', 'episode', 'words', 'sound', 'grammar', 'decode', 'dictation', 'task', 'fluency', 'personal',
  'deconstruction', 'review', 'pretask', 'focus', 'replay',
] as const;

export function Motivation() {
  return (
    <details class="card">
      <summary>{t('settings.motivation_title')}</summary>
      <ul class="plain-list">
        {PRINCIPLES.map((k) => (
          <li key={k}>{t(`settings.motivation.${k}`)}</li>
        ))}
      </ul>
      <h3>{t('settings.why_title')}</h3>
      <dl class="why-list">
        {KINDS.map((k) => (
          <div key={k}>
            <dt>{t(`settings.kinds.${k}`)}</dt>
            <dd>{t(`why.${k}`)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
