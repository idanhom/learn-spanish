/**
 * Entry point. Order matters (ARC-11): a `#restore=` payload is read and stripped from the URL before anything
 * renders, and kept in memory only. Then the theme, the router and the first paint; the store opens with its card
 * projection and storage-full listener (ARC-05, ARC-06), and the units and the lexicon index load after first
 * paint. The service worker registers in the production build only (checklist item 17, ARC-03, ARC-04).
 */
import { effect } from '@preact/signals';
import { render } from 'preact';
import { readRestoreFragment, RESTORE_ROUTE } from './backup/link';
import { App } from './app/App';
import { installDebugHook } from './app/debug';
import { preview, setPreview } from './app/preview';
import { parseHash, route, startRouter } from './app/router';
import { events, loadContent, openStore, restorePayload } from './app/state';
import { setSpokenName } from './audio/load';
import { learnerName } from './dialogue';
import { applyTheme } from './app/theme';
import { registerDialogueRunners } from './screens/dialogue/runners';
import { registerStoryRunners } from './story/runners';
import './app/styles.css';
import './exercises/exercises.css';
import './story/story.css';
import { startHousekeeping } from './app/housekeeping';
import { registerServiceWorker } from './app/sw-client';
import './screens/pages.css';

const payload = readRestoreFragment(location.hash);
if (payload !== null) {
  restorePayload.value = payload;
  // A backup belongs in the learner's own log, never in a preview (S51).
  setPreview(false);
  preview.value = false;
  history.replaceState(null, '', `${location.pathname}${location.search}${RESTORE_ROUTE}`);
}
route.value = parseHash(location.hash);

applyTheme();
startRouter();
installDebugHook();
// Part 3b's step runners: the story player and the dialogue UI.
registerStoryRunners();
registerDialogueRunners();

// A line with the learner's name plays the clip that says the default name (open item 18a): the lookup needs the name.
effect(() => setSpokenName(learnerName(events.value)));

const root = document.getElementById('app');
if (root) render(<App />, root);

void openStore();
void loadContent();
// Part 4a: the recorder loads as its own chunk after first paint; storage housekeeping and the standalone tap.
void import('./recorder').then((m) => m.installRecorder()).catch(() => undefined);
startHousekeeping();
registerServiceWorker();
