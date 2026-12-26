/**
 * End-of-session offers, never during an exercise and never as nags: the setup offers after the first and second
 * lessons (S32: time and if-then plan, then moments), the plan's review after day 14 or after 2 weeks below target
 * (MOT-10, MOT-11); the backup reminder (from the third active
 * day while storage is not persisted, unless a backup or a "Not now" is younger than 7 days (S73); else 30 days after
 * the last backup; synthesis failure mode 8, ARC-08). Each closes with "Not now".
 */
import { useEffect, useState } from 'preact/hooks';
import { readPrefs, writePrefs } from '../app/prefs';
import { clock, events } from '../app/state';
import { saveFile } from '../backup/actions';
import { backupReminder, type Reminder } from '../backup/reminder';
import { t } from '../copy';
import { isPersisted } from '../store/persist';
import { currentPlan, planPrompt } from './plans';
import { PlanForm } from './PlanForm';
import { SetupOffer } from './SetupOffer';

/** The plan's review (day 14, or 2 weeks below target). Writing the first plan is the setup offer's part (S32). */
function PlanOffer() {
  const evs = events.value;
  const [prompt] = useState(() => planPrompt(evs, clock.now()));
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  if (!prompt || prompt === 'write' || done) return null;
  return (
    <section class="card plan-offer">
      <p>{t(`habits.prompt_${prompt}`)}</p>
      {open ? (
        <PlanForm initial={currentPlan(evs)} onDone={() => setDone(true)} />
      ) : (
        <div class="btn-row">
          <button type="button" class="btn" onClick={() => setOpen(true)}>
            {t('habits.review_plan')}
          </button>
          <button type="button" class="btn btn-quiet" onClick={() => setDone(true)}>
            {t('habits.not_now')}
          </button>
        </div>
      )}
    </section>
  );
}

function BackupOffer() {
  const [reminder, setReminder] = useState<Reminder>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    void isPersisted().then((p) => setReminder(backupReminder(events.value, clock.now(), p, readPrefs().backupLater)));
  }, []);
  if (!reminder || closed) return null;
  // S73: "Not now" is an answer; the offer comes back after a week, not at the next close.
  const later = () => {
    writePrefs({ backupLater: clock.now() });
    setClosed(true);
  };
  return (
    <section class="card backup-offer">
      <p>{t(reminder.kind === 'unpersisted' ? 'backup.reminder' : 'backup.reminder_persisted')}</p>
      <div class="btn-row">
        <button type="button" class="btn" onClick={() => void saveFile(false).then(() => setMsg(t('backup.saved')))}>
          {t('backup.save_file')}
        </button>
        <button type="button" class="btn btn-quiet" onClick={later}>
          {t('habits.not_now')}
        </button>
      </div>
      {msg && <p role="status" class="fb-note">{msg}</p>}
    </section>
  );
}

export function CloseCards() {
  return (
    <>
      <SetupOffer />
      <PlanOffer />
      <BackupOffer />
    </>
  );
}
