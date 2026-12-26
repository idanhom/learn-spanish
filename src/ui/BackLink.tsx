/**
 * Back from a deep page (plan, settings, backup, credits, about, an episode, a practice conversation) to where the
 * learner came from: the last tab, unit page or Me view, or the running session (then it says so).
 */
import { lastHub } from '../app/router';
import { currentRun } from '../app/session';
import { t } from '../copy';

export function BackLink() {
  const hub = lastHub.value;
  const toSession = hub === '#/session' && currentRun.value !== null;
  return (
    <p class="back-link">
      <a class="link-tap" href={toSession ? '#/session' : hub === '#/session' ? '#/today' : hub}>{t(toSession ? 'shell.back_session' : 'shell.back')}</a>
    </p>
  );
}
