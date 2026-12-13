/** The pages reached from the Me tab and the header menu (part 4a): plan, settings, backup, credits, about. */
import type { Page } from '../app/router';
import { AboutScreen } from './About';
import { BackupScreen } from './Backup';
import { CreditsScreen } from './Credits';
import { PlanScreen } from './Plan';
import { SettingsScreen } from './Settings';

export function PageScreen({ page }: { page: Page }) {
  switch (page) {
    case 'plan':
      return <PlanScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'backup':
      return <BackupScreen />;
    case 'credits':
      return <CreditsScreen />;
    case 'about':
      return <AboutScreen />;
  }
}
