/**
 * `#/welcome` (app-architecture "Routes and screens"): the first launch. What the app is, the time range with its
 * honest framing (S24), the privacy line, then optional questions, each skippable: the name (stored on the device),
 * daily minutes and weekly target (MOT-16), one vision scene (MOT-24) and the first if-then plan (MOT-10). The last
 * screen shows the scene together with the next concrete action, the first lesson. No account, nothing sent.
 * Today opens it once, on a first launch with an empty log; it is marked as seen as soon as it shows.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { writePrefs } from '../app/prefs';
import { go } from '../app/router';
import { events } from '../app/state';
import { course } from '../content';
import { t } from '../copy';
import { currentVisions } from '../habits/onboarding';
import { PlanForm } from '../habits/PlanForm';
import { nextStepTitle, VisionCard } from '../habits/VisionCard';
import { NameStep, TimeStep, VisionStep } from './welcome/Steps';

const ALL_STEPS = ['intro', 'name', 'time', 'vision', 'plan', 'done'] as const;
type WelcomeStep = (typeof ALL_STEPS)[number];
/** The moment step shows only when the course has preset moments (S27). */
const STEPS: readonly WelcomeStep[] = course.moments?.length ? ALL_STEPS : ALL_STEPS.filter((s) => s !== 'vision');
const QUESTIONS = STEPS.length - 2;

let shown = false;
/** True once the welcome showed in this page, also where localStorage is unavailable. */
export const welcomeShown = (): boolean => shown;

export function WelcomeScreen() {
  const [step, setStep] = useState<WelcomeStep>('intro');
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    shown = true;
    writePrefs({ welcomed: true });
  }, []);
  useEffect(() => {
    if (step !== 'intro') head.current?.focus();
  }, [step]);
  const next = () => setStep(STEPS[STEPS.indexOf(step) + 1] ?? 'done');
  const n = STEPS.indexOf(step);
  const title = nextStepTitle();
  const vision = currentVisions(events.value)[0];

  return (
    <section class="page welcome">
      <h1 tabIndex={-1} ref={head}>
        {step === 'done' ? t('welcome.done_title') : t('welcome.title')}
      </h1>
      {step !== 'intro' && step !== 'done' && <p class="muted step-count">{t('welcome.step_of', { n, total: QUESTIONS })}</p>}
      {step === 'intro' && (
        <>
          <p>{t('welcome.what')}</p>
          <p>{t('welcome.time')}</p>
          <p>{t('welcome.mistakes')}</p>
          <p class="welcome-privacy">{t('welcome.privacy')}</p>
          <p class="muted">{t('welcome.setup_line')}</p>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" onClick={next}>
              {t('welcome.start')}
            </button>
            <button type="button" class="btn btn-quiet" onClick={() => go('#/today')}>
              {t('welcome.skip_all')}
            </button>
          </div>
        </>
      )}
      {step === 'name' && <NameStep onNext={next} />}
      {step === 'time' && <TimeStep onNext={next} />}
      {step === 'vision' && <VisionStep onNext={next} />}
      {step === 'plan' && (
        <div class="welcome-step">
          <h2>{t('welcome.plan_title')}</h2>
          <p>{t('welcome.plan_help')}</p>
          <PlanForm initial={{}} withObstacle={false} onDone={next} />
        </div>
      )}
      {step === 'done' && (
        <>
          {vision && <VisionCard vision={vision} next={title} />}
          {!vision && title && <p>{t('welcome.done_next', { title })}</p>}
          <button type="button" class="btn btn-primary" onClick={() => go('#/today')}>
            {t('welcome.done_go')}
          </button>
        </>
      )}
    </section>
  );
}
