/**
 * One unit activity as a session step (mechanics "Activity kinds as session steps"). Item kinds run through the
 * trial loop; grammar shows its explanation first and sound its phonetic note (captions hidden, LIS-24); focus
 * replays the missed turns of the anchor attempt; fluency runs two rounds; personal adds the personal kit;
 * deconstruction is unscored. Story and dialogue kinds use part 3b's registered runners.
 */
import { useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { LEARNER_VOICE } from '../../audio/manifest';
import type { SessionRun } from '../../app/session';
import { unitById } from '../../app/state';
import { t } from '../../copy';
import { activeTrial } from '../../exercises/active';
import { TrialLoop } from '../../exercises/TrialLoop';
import { roundOf, takenIn } from '../../planner/intro';
import type { SessionStep } from '../../planner/types';
import { SpanishText } from '../../ui/SpanishText';
import { DeconstructionRunner } from './DeconstructionRunner';
import { FluencyRunner } from './FluencyRunner';
import { GrammarIntro } from './GrammarIntro';
import { KitRunner } from './KitRunner';
import { Registered } from './PendingStep';
import { StepHeader } from './StepHeader';
import { EnglishText } from '../../ui/EnglishText';

type UnitStepT = Extract<SessionStep, { type: 'unit' }>;

/** Steps where everything is answered by ear or about sound: one named round (S58) */
const SOUND_STEPS = new Set(['sound', 'decode', 'dictation']);

export function UnitStep({ step, run, onDone }: { step: UnitStepT; run: SessionRun; onDone: (completed: boolean) => void }) {
  const r = step.run;
  const unit = unitById(step.unit);
  const queue = run.queue(step);
  const [kit, setKit] = useState(false);
  const title = step.why.title_en ?? unit?.sessions.find((s) => s.n === step.n)?.title_en ?? '';
  const ref = step.activity.id;
  // Introductions held by the low accuracy band (MEM-23) leave the step open, so they come back next session.
  const done = () => onDone(!(queue && queue.held().length > 0));
  const loop = (hideText = false, then: () => void = done) =>
    queue ? <TrialLoop queue={queue} run={run} mode={{ hideText }} stepRef={ref} onDone={then} /> : <Auto onDone={then} />;

  let body;
  switch (r.kind) {
    case 'episode':
    case 'task':
    case 'replay':
    case 'pretask':
      body = <Registered k={r.kind} step={step} run={run} onDone={onDone} />;
      break;
    case 'fluency':
      body = <FluencyRunner rounds={r.rounds} unit={step.unit} activity={ref} run={run} onDone={done} />;
      break;
    case 'deconstruction':
      body = <DeconstructionRunner sentences={r.sentences} unit={unit} activity={ref} run={run} onDone={done} />;
      break;
    case 'grammar':
      body = (
        <>
          {r.grammar && <GrammarIntro grammar={r.grammar} shown={r.collapsible} passed={r.passed} unit={unit} onLookup={run.lookup(ref)} />}
          {loop()}
        </>
      );
      break;
    case 'sound':
      body = (
        <>
          {r.note && <p class="note-block"><EnglishText text={r.note} /></p>}
          {loop(true)}
        </>
      );
      break;
    case 'personal':
      body = kit ? <KitRunner kit={r.kit} unit={unit} run={run} onDone={done} /> : loop(false, () => setKit(true));
      break;
    case 'focus':
      body = (
        <>
          {r.missed.map((m) => (
            <div key={m.node} class="card">
              <SpanishText text={m.model_es} unit={unit} name={run.learnerName} scope={{ dialogue: m.dialogue }} onLookup={run.lookup(ref)} />
              <PlayButton text={m.model_es} voice={LEARNER_VOICE} />
            </div>
          ))}
          {loop()}
        </>
      );
      break;
    default:
      body = loop();
  }
  // A words step names the round on screen (S54) and how far it is: new words and phrases met so far, of the total.
  // A step taken up again counts the words it was done with before (S80), so the line does not start over.
  const met = r.kind === 'words' && queue && activeTrial.value
    ? new Set([
      ...[...takenIn(run.ctx.input.events, ref)].filter((id) => r.lexemes.some((l) => l.id === id)),
      ...queue.shown.filter((x) => x.trial.kind === 'present').map((x) => x.trial.lexeme?.id ?? x.trial.family),
    ]).size
    : 0;
  return (
    <section class="step">
      <StepHeader title={title} why={step.why} />
      {r.kind === 'words' && activeTrial.value && (
        <p class="round">
          <b>{t(`session.rounds.${roundOf(activeTrial.value)}`)}</b>
          {met > 0 && <span>{t('session.words_progress', { n: met, total: r.lexemes.length })}</span>}
        </p>
      )}
      {SOUND_STEPS.has(step.activity.kind) && activeTrial.value && <p class="round"><b>{t('session.rounds.sound')}</b></p>}
      {body}
    </section>
  );
}

/** A step with no trials (a grammar note with no items) ends on Continue. */
function Auto({ onDone }: { onDone: () => void }) {
  return (
    <button type="button" class="btn btn-primary" onClick={onDone}>
      {t('common.continue')}
    </button>
  );
}
