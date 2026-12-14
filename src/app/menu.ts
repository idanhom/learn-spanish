/**
 * The pages of the header menu (S33): the plan, settings, backup, credits and about, from every screen. A session is
 * no exception: a run pauses whenever its screen is left and Today offers to resume it (src/app/App.tsx). Pure.
 */
export interface MenuLink {
  href: string;
  /** Copy key of the label */
  label: string;
}

const LINKS: readonly MenuLink[] = [
  { href: '#/plan', label: 'habits.plan_title' },
  { href: '#/settings', label: 'settings.title' },
  { href: '#/backup', label: 'backup.title' },
  { href: '#/credits', label: 'credits.title' },
  { href: '#/about', label: 'about.title' },
];

/** The menu's links. `inSession` is kept so a later rule can differ by screen; today it changes nothing. */
export function menuLinks(_inSession: boolean): readonly MenuLink[] {
  return LINKS;
}
