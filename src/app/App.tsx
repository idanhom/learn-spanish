/**
 * The shell (checklist item 5, ARC-28): a skip link, the header, the storage-full message, the main region with the
 * screen for the hash route, the tab bar (hidden inside a session and on the welcome) and the shell's live region.
 * "Leave the session" asks first; leaving pauses the run, and Today offers to resume it. Phone first: one
 * column, no horizontal scroll at 320 px.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../copy';
import { DialogueScreen } from '../screens/DialogueScreen';
import { EpisodeScreen } from '../screens/Episode';
import { Path } from '../screens/Path';
import { MeScreen } from '../screens/Me';
import { PageScreen } from '../screens/Pages';
import { RestoreScreen } from '../screens/Restore';
import { SessionScreen } from '../screens/Session';
import { PracticeScreen } from '../screens/Practice';
import { Today } from '../screens/Today';
import { PersonScreen } from '../screens/PersonScreen';
import { UnitPage } from '../screens/UnitPage';
import { WelcomeScreen } from '../screens/Welcome';
import { StatusRegion } from '../ui/StatusRegion';
import { Header } from './Header';
import { PreviewBanner } from './PreviewBanner';
import { QuotaBanner } from './QuotaBanner';
import { go, lastHub, route, tabFor, type Route } from './router';
import { currentRun } from './session';
import { unitById } from './state';
import { TabBar } from './TabBar';

function Screen({ r }: { r: Route }) {
  switch (r.name) {
    case 'today':
      return <Today />;
    case 'session':
      return <SessionScreen />;
    case 'path':
      return <Path />;
    case 'practice':
      return <PracticeScreen sub={r.sub} />;
    case 'episode':
      return <EpisodeScreen key={r.id} id={r.id} />;
    case 'dialogue':
      return <DialogueScreen key={r.id} id={r.id} />;
    case 'unit':
      return <UnitPage key={r.id} id={r.id} />;
    case 'person':
      return <PersonScreen key={r.id} id={r.id} />;
    case 'me':
      return <MeScreen sub={r.sub} />;
    case 'restore':
      return <RestoreScreen />;
    case 'page':
      return <PageScreen key={r.page} page={r.page} />;
    case 'welcome':
      return <WelcomeScreen />;
  }
}

const focusMain = () => document.getElementById('main')?.focus();

/** The name of the screen, for the browser tab and for a screen reader that reads the title on a page change. */
function screenName(r: Route): string {
  switch (r.name) {
    case 'today':
    case 'path':
    case 'practice':
    case 'me':
      return t(`tabs.${r.name}`);
    case 'session':
      return t('titles.session');
    case 'unit':
      return unitById(r.id)?.title ?? t('tabs.path');
    case 'person':
      return t('person.title');
    case 'episode':
      return t('titles.episode');
    case 'dialogue':
      return t('titles.dialogue');
    case 'restore':
      return t('backup.title');
    case 'page':
      return t(`titles.${r.page}`);
    case 'welcome':
      return t('welcome.title');
  }
}

export function App() {
  const r = route.value;
  const run = currentRun.value;
  const inSession = r.name === 'session' && run !== null;
  const atClose = run?.step?.type === 'close';
  const [confirm, setConfirm] = useState(false);
  const stay = useRef<HTMLButtonElement>(null);
  const name = screenName(r);
  useEffect(() => {
    document.title = `${name} · ${t('app.name')}`;
  }, [name]);
  useEffect(() => {
    if (confirm) stay.current?.focus();
  }, [confirm]);
  // A run pauses whenever its screen is left (Leave, the menu, Back) and resumes when it is shown again.
  useEffect(() => {
    if (!run) return;
    if (r.name === 'session') run.resume();
    else run.pause();
    setConfirm(false);
  }, [r, run]);
  return (
    <div class={`shell${inSession ? ' in-session' : ''}`}>
      <button type="button" class="skip-link" onClick={focusMain}>
        {t('shell.skip')}
      </button>
      <Header onLeave={inSession && !atClose ? () => setConfirm(true) : undefined} />
      {inSession && confirm && (
        <div class="leave-confirm" role="group" aria-label={t('shell.leave')}>
          <p>{t('shell.leave_confirm')}</p>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" onClick={() => setConfirm(false)} ref={stay}>
              {t('shell.leave_stay')}
            </button>
            <button type="button" class="btn" onClick={() => go('#/today')}>
              {t('shell.leave_go')}
            </button>
          </div>
        </div>
      )}
      <PreviewBanner />
      <QuotaBanner />
      <main id="main" tabIndex={-1}>
        <Screen r={r} />
      </main>
      {!inSession && r.name !== 'welcome' && <TabBar current={tabFor(r, lastHub.value)} />}
      <StatusRegion />
    </div>
  );
}
