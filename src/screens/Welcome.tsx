/**
 * `#/welcome` (app-vision "First launch", S32): one screen before the first lesson. What the app is, the time range
 * with its honest framing (S24), that mistakes are expected, the privacy line, then "Start the first lesson" (the tap
 * unlocks audio, SPE-05; until the units have loaded it reads "Opening the course" and waits) or "Look around
 * first". It asks nothing: the time, the if-then plan and the moments are offered after the first and second lessons
 * (src/habits/SetupOffer.tsx). No account, nothing sent. Today opens it on a first launch with an empty log; it counts
 * as seen once a button is tapped, so leaving early brings it back on the next launch (not again in this page).
 */
import { useEffect, useState } from 'preact/hooks';
import { unlockAudio } from '../audio/player';
import { writePrefs } from '../app/prefs';
import { go } from '../app/router';
import { startSession } from '../app/session';
import { units } from '../app/state';
import { t } from '../copy';

let shown = false;
/** True once the welcome showed in this page, also where localStorage is unavailable. */
export const welcomeShown = (): boolean => shown;

export function WelcomeScreen() {
  const [busy, setBusy] = useState(false);
  // The course loads all its units before a session can be planned; on a slow first load the welcome shows first,
  // and a tap then would land on Today with no lesson (live-test 2026-12-14).
  const ready = units.value !== null;
  useEffect(() => {
    shown = true;
  }, []);
  const start = async () => {
    unlockAudio();
    if (busy) return;
    writePrefs({ welcomed: true });
    setBusy(true);
    const run = await startSession();
    setBusy(false);
    go(run ? '#/session' : '#/today');
  };
  const look = () => {
    writePrefs({ welcomed: true });
    go('#/today');
  };

  return (
    <section class="page welcome">
      <h1>{t('welcome.title')}</h1>
      <p>{t('welcome.what')}</p>
      <p>{t('welcome.time')}</p>
      <p>{t('welcome.mistakes')}</p>
      <p class="welcome-privacy">{t('welcome.privacy')}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" disabled={busy || !ready} aria-busy={!ready} onClick={() => void start()}>
          {t(ready ? 'welcome.start' : 'today.loading')}
        </button>
        <button type="button" class="btn btn-quiet" onClick={look}>
          {t('welcome.look')}
        </button>
      </div>
    </section>
  );
}
