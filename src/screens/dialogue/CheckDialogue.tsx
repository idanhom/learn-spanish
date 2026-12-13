/**
 * The unit check's can-do dialogue (mechanics "Rehearsal and checks", "Unit check"; MTH-17, MOT-23, ASM-12, S13).
 * First up to 2 private rehearsals, which run the anchor task dialogue so the check stays unseen (feedback 102);
 * then the check run of `check.cando_task` at the highest open level, captions off and natural speed. "Show text"
 * marks the run captioned; stepping down makes it practice. A pass on unseen content counts as first success.
 */
import { useState } from 'preact/hooks';
import type { SessionRun } from '../../app/session';
import { events } from '../../app/state';
import type { Unit } from '../../content/types';
import { t } from '../../copy';
import { rehearsalOffer, runSetup, type RunSetup } from '../../dialogue';
import { DialogueRunner } from './DialogueRunner';

type Mode = { kind: 'offer' } | { kind: 'rehearsal' | 'check'; setup: RunSetup; n: number };

export function CheckDialogue({ unit, run, onDone }: { unit: Unit; run: SessionRun | null; onDone: (completed: boolean) => void }) {
  const [mode, setMode] = useState<Mode>({ kind: 'offer' });
  const [runs, setRuns] = useState(0);
  const check = unit.dialogues.find((d) => d.id === unit.check.cando_task);
  const offer = rehearsalOffer(unit, events.value);
  const anchor = unit.dialogues.find((d) => d.id === offer.dialogue);
  if (!check) {
    return (
      <div class="card">
        <p>{t('dialogue.not_found')}</p>
        <button type="button" class="btn btn-primary" onClick={() => onDone(false)}>
          {t('session.skip')}
        </button>
      </div>
    );
  }

  if (mode.kind === 'rehearsal' && anchor) {
    return (
      <DialogueRunner key={`r${mode.n}`} unit={unit} dialogue={anchor} context="rehearsal" level={mode.setup.level} unseen={false}
        askName={mode.setup.askName} run={run} onDone={() => setMode({ kind: 'offer' })} />
    );
  }
  if (mode.kind === 'check') {
    return (
      <DialogueRunner key={`c${mode.n}`} unit={unit} dialogue={check} context="check" level={mode.setup.level} unseen={mode.setup.unseen}
        captions={false} askName={mode.setup.askName} run={run} onDone={(x) => onDone(x.completed)} />
    );
  }
  const start = (kind: 'rehearsal' | 'check') => {
    const id = kind === 'check' ? check.id : (anchor?.id ?? check.id);
    setMode({ kind, setup: runSetup(unit, id, kind, events.value), n: runs });
    setRuns(runs + 1);
  };
  return (
    <div class="card">
      <h3>{check.title_en}</h3>
      <p>{check.goal_en}</p>
      <p class="muted">{t('dialogue.check_intro')}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => start('check')}>
          {t('dialogue.check_start')}
        </button>
        {anchor && offer.remaining > 0 && (
          <button type="button" class="btn" onClick={() => start('rehearsal')}>
            {t('dialogue.rehearse_n', { n: offer.remaining })}
          </button>
        )}
      </div>
    </div>
  );
}
