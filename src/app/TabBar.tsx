/** The tab bar: Today, Path, Practice, Me (S33). Plain links to hash routes, each with a small drawn icon. */
import type { ComponentChildren } from 'preact';
import { t } from '../copy';
import { TABS, type Tab } from './router';

/** 24 by 24, drawn with the text colour: a calendar, a winding way, a speech bubble, a person. */
const ICONS: Record<Tab, ComponentChildren> = {
  today: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M8 3v4M16 3v4" />
    </>
  ),
  path: (
    <>
      <path d="M6 19c5 0 3-6 6-6s1-6 6-6" />
      <circle cx="6" cy="19" r="1.6" />
      <circle cx="18" cy="7" r="1.6" />
    </>
  ),
  practice: <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
  me: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" />
    </>
  ),
};

export function TabBar({ current }: { current: Tab | null }) {
  return (
    <nav class="tabbar" aria-label={t('shell.nav')}>
      {TABS.map((tab) => (
        <a key={tab} href={`#/${tab}`} class="tab" aria-current={current === tab ? 'page' : undefined}>
          <svg class="tab-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[tab]}</svg>
          <span>{t(`tabs.${tab}`)}</span>
        </a>
      ))}
    </nav>
  );
}
