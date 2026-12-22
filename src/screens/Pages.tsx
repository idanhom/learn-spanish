/** The pages reached from the Me tab and the header menu (part 4a): plan, settings, backup, credits, about, each with Back. */
import type { Page } from '../app/router';
import { preview } from '../app/preview';
import { t } from '../copy';
import { BackLink } from '../ui/BackLink';
import { AboutScreen } from './About';
import { BackupScreen } from './Backup';
import { CreditsScreen } from './Credits';
import { PlanScreen } from './Plan';
import { SettingsScreen } from './Settings';

function Body({ page }: { page: Page }) {
  switch (page) {
    case 'plan':
      return <PlanScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'backup':
      // A preview's log is thrown away: saving it, or restoring over it, would mislead (S51).
      return preview.value ? <p>{t('preview.no_backup')}</p> : <BackupScreen />;
    case 'credits':
      return <CreditsScreen />;
    case 'about':
      return <AboutScreen />;
  }
}

/** Each page opens with a Back link to where the learner came from. */
export function PageScreen({ page }: { page: Page }) {
  return (
    <>
      <BackLink />
      <Body page={page} />
    </>
  );
}
