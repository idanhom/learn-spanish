/** The tab bar: Today, Path, Story, Me (app-architecture "Routes and screens"). Plain links to hash routes. */
import { t } from '../copy';
import { TABS, type Tab } from './router';

const ICONS: Record<Tab, string> = { today: '○', path: '△', story: '□', me: '◇' };

export function TabBar({ current }: { current: Tab | null }) {
  return (
    <nav class="tabbar" aria-label={t('shell.nav')}>
      {TABS.map((tab) => (
        <a key={tab} href={`#/${tab}`} class="tab" aria-current={current === tab ? 'page' : undefined}>
          <span class="tab-icon" aria-hidden="true">
            {ICONS[tab]}
          </span>
          <span>{t(`tabs.${tab}`)}</span>
        </a>
      ))}
    </nav>
  );
}
