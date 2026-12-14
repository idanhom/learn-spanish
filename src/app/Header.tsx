/**
 * The top bar: app name, inside a session the way out, and a small menu (S33): the plan, settings and backup outside a
 * session, and Credits and About in 2 taps from every screen, sessions included (CON-04), and switches the feedback style between Warm and Brief (VOI-20) and
 * the theme in 2 taps, also mid-session. The theme is not on the bar itself (S29); Settings has it too.
 */
import { t } from '../copy';
import { feedbackStyle, setFeedbackStyle } from '../exercises/style';
import { nextTheme, setTheme, themeMode } from './theme';

export function Header({ onLeave }: { onLeave?: (() => void) | undefined }) {
  const mode = themeMode.value;
  const style = feedbackStyle.value;
  const close = (e: Event) => (e.currentTarget as HTMLElement).closest('details')?.removeAttribute('open');
  return (
    <header class="header">
      {onLeave ? (
        <button type="button" class="btn btn-quiet" onClick={onLeave}>
          {t('shell.leave')}
        </button>
      ) : (
        <span class="app-name">{t('app.name')}</span>
      )}
      <details class="menu">
        <summary class="btn btn-quiet">{t('shell.menu')}</summary>
        <ul class="menu-list">
          {!onLeave && (
            <>
              <li>
                <a href="#/plan" onClick={close}>
                  {t('habits.plan_title')}
                </a>
              </li>
              <li>
                <a href="#/settings" onClick={close}>
                  {t('settings.title')}
                </a>
              </li>
              <li>
                <a href="#/backup" onClick={close}>
                  {t('backup.title')}
                </a>
              </li>
            </>
          )}
          <li>
            <a href="#/credits" onClick={close}>
              {t('credits.title')}
            </a>
          </li>
          <li>
            <a href="#/about" onClick={close}>
              {t('about.title')}
            </a>
          </li>
          <li>
            <button type="button" class="menu-btn" onClick={() => setTheme(nextTheme(mode))}>
              {t('shell.theme', { mode: t(`shell.theme_${mode}`) })}
            </button>
          </li>
          <li>
            <button type="button" class="menu-btn" onClick={() => setFeedbackStyle(style === 'warm' ? 'brief' : 'warm')}>
              {t('feedback.style.menu', { style: t(`feedback.style.${style}`) })}
            </button>
          </li>
        </ul>
      </details>
    </header>
  );
}
