/**
 * The shell (checklist item 5, ARC-28): a skip link, the header, the storage-full message, the main region with the
 * screen for the hash route, the tab bar (hidden inside a session) and the shell's live region. Phone first: one
 * column, no horizontal scroll at 320 px.
 */
import { t } from '../copy';
import { DialogueScreen } from '../screens/DialogueScreen';
import { EpisodeScreen } from '../screens/Episode';
import { Path } from '../screens/Path';
import { MeScreen } from '../screens/Me';
import { PageScreen } from '../screens/Pages';
import { Pending } from '../screens/Pending';
import { RestoreScreen } from '../screens/Restore';
import { SessionScreen } from '../screens/Session';
import { Story } from '../screens/Story';
import { Today } from '../screens/Today';
import { UnitPage } from '../screens/UnitPage';
import { WelcomeScreen } from '../screens/Welcome';
import { StatusRegion } from '../ui/StatusRegion';
import { Header } from './Header';
import { QuotaBanner } from './QuotaBanner';
import { go, route, tabOf, type Route } from './router';
import { currentRun } from './session';
import { TabBar } from './TabBar';

function Screen({ r }: { r: Route }) {
  switch (r.name) {
    case 'today':
      return <Today />;
    case 'session':
      return <SessionScreen />;
    case 'path':
      return <Path />;
    case 'story':
      return <Story />;
    case 'episode':
      return <EpisodeScreen key={r.id} id={r.id} />;
    case 'dialogue':
      return <DialogueScreen key={r.id} id={r.id} />;
    case 'unit':
      return <UnitPage key={r.id} id={r.id} />;
    case 'me':
      return <MeScreen sub={r.sub} />;
    case 'restore':
      return <RestoreScreen />;
    case 'page':
      return <PageScreen key={r.page} page={r.page} />;
    case 'welcome':
      return <WelcomeScreen />;
    default:
      return <Pending />;
  }
}

const focusMain = () => document.getElementById('main')?.focus();

export function App() {
  const r = route.value;
  const run = currentRun.value;
  const inSession = r.name === 'session' && run !== null;
  const leave = async () => {
    if (!run) return;
    await run.end(false);
    currentRun.value = null;
    go('#/today');
  };
  return (
    <div class={`shell${inSession ? ' in-session' : ''}`}>
      <button type="button" class="skip-link" onClick={focusMain}>
        {t('shell.skip')}
      </button>
      <Header onLeave={inSession ? () => void leave() : undefined} />
      <QuotaBanner />
      <main id="main" tabIndex={-1}>
        <Screen r={r} />
      </main>
      {!inSession && r.name !== 'welcome' && <TabBar current={tabOf(r)} />}
      <StatusRegion />
    </div>
  );
}
