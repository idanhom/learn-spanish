/**
 * `#/dialogue/<dialogue id>`: a practice run outside a session (context `rerun`, app-architecture "Routes and
 * screens"), at the highest open level. A unit's check dialogue stays reserved until its check has run, so the check
 * is drawn from unseen content (ASM-12, ASM-13). An errand conversation is redone here with its text hidden again
 * (S43, S44).
 */
import { useState } from 'preact/hooks';
import { preview } from '../app/preview';
import { go, lastHub } from '../app/router';
import { currentRun } from '../app/session';
import { events, units } from '../app/state';
import { t } from '../copy';
import { reservedForCheck as reserved, runSetup } from '../dialogue';
import { BackLink } from '../ui/BackLink';
import { DialogueRunner } from './dialogue/DialogueRunner';

/** True while `id` is some unit's check dialogue and no check run of it exists. */
export function reservedForCheck(id: string): boolean {
  return !preview.value && reserved(units.value ?? [], events.value, id);
}

export function DialogueScreen({ id }: { id: string }) {
  const [round, setRound] = useState(0);
  const us = units.value;
  if (!us) return <p aria-busy="true">{t('today.loading')}</p>;
  const unit = us.find((u) => u.dialogues.some((d) => d.id === id));
  const dialogue = unit?.dialogues.find((d) => d.id === id);
  const back = <BackLink />;
  if (!unit || !dialogue) return <section>{back}<p>{t('dialogue.not_found')}</p></section>;
  if (reservedForCheck(id)) return <section>{back}<p>{t('dialogue.reserved')}</p></section>;
  const setup = runSetup(unit, id, 'rerun', events.value);
  return (
    <section class="dialogue-screen">
      {back}
      <DialogueRunner key={round} unit={unit} dialogue={dialogue} context="rerun" level={setup.level} unseen={false} askName={setup.askName}
        errand={setup.errand} run={null} onDone={() => {
          setRound(round + 1);
          // As the Back link: to the paused session when there is one, else where the learner came from.
          go(lastHub.value === '#/session' && !currentRun.value ? '#/today' : lastHub.value);
        }} />
    </section>
  );
}
