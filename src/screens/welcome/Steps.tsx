/**
 * The optional questions of the first-launch welcome: the learner's name, the daily minutes and weekly target
 * (MOT-16 defaults kept, S25 open), and one vision scene mapped to at least 2 can-dos (MOT-24). Each step has
 * "Skip" and "Continue"; Continue writes the answer as an event, Skip writes nothing.
 */
import { useState } from 'preact/hooks';
import { append, units } from '../../app/state';
import {
  DAILY_MINUTES_CHOICES, DAILY_MINUTES_DEFAULT, LEARNER_NAME_DEFAULT, WEEKLY_TARGET_DEFAULT, WEEKLY_TARGET_MAX, WEEKLY_TARGET_MIN,
} from '../../config';
import { t } from '../../copy';
import { validVision, visionEvent, welcomeSettings } from '../../habits/onboarding';

export interface StepProps {
  onNext: () => void;
}

function Buttons({ ready, onSave, onSkip }: { ready: boolean; onSave: () => void; onSkip: () => void }) {
  return (
    <div class="btn-row">
      <button type="submit" class="btn btn-primary" disabled={!ready} onClick={(e) => { e.preventDefault(); onSave(); }}>
        {t('welcome.next')}
      </button>
      <button type="button" class="btn btn-quiet" onClick={onSkip}>
        {t('welcome.skip')}
      </button>
    </div>
  );
}

export function NameStep({ onNext }: StepProps) {
  const [name, setName] = useState('');
  const save = async () => {
    const e = welcomeSettings({ name });
    if (e) await append(e);
    onNext();
  };
  return (
    <form class="welcome-step">
      <h2>{t('welcome.name_title')}</h2>
      <p>{t('welcome.name_help', { name: LEARNER_NAME_DEFAULT })}</p>
      <p class="field">
        <label for="welcome-name">{t('welcome.name_label')}</label>
        <input id="welcome-name" class="text-input" type="text" value={name} maxLength={40} placeholder={LEARNER_NAME_DEFAULT} autocomplete="off" onInput={(e) => setName((e.target as HTMLInputElement).value)} />
      </p>
      <Buttons ready onSave={() => void save()} onSkip={onNext} />
    </form>
  );
}

export function TimeStep({ onNext }: StepProps) {
  const [minutes, setMinutes] = useState<number>(DAILY_MINUTES_DEFAULT);
  const [target, setTarget] = useState<number>(WEEKLY_TARGET_DEFAULT);
  const targets = Array.from({ length: WEEKLY_TARGET_MAX - WEEKLY_TARGET_MIN + 1 }, (_, i) => WEEKLY_TARGET_MIN + i);
  const save = async () => {
    const e = welcomeSettings({ dailyMinutes: minutes, weeklyTarget: target });
    if (e) await append(e);
    onNext();
  };
  return (
    <form class="welcome-step">
      <h2>{t('welcome.time_title')}</h2>
      <p>{t('welcome.time_help')}</p>
      <fieldset>
        <legend>{t('habits.minutes_legend')}</legend>
        <div class="btn-row">
          {DAILY_MINUTES_CHOICES.map((n) => (
            <button key={n} type="button" class="btn btn-small" aria-pressed={minutes === n} onClick={() => setMinutes(n)}>
              {t('habits.minutes_n', { n })}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('habits.target_legend')}</legend>
        <div class="btn-row">
          {targets.map((n) => (
            <button key={n} type="button" class="btn btn-small" aria-pressed={target === n} onClick={() => setTarget(n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <p class="muted">{t('welcome.time_note', { n: minutes })}</p>
      <Buttons ready onSave={() => void save()} onSkip={onNext} />
    </form>
  );
}

export function VisionStep({ onNext }: StepProps) {
  const [scene, setScene] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const candos = (units.value ?? []).flatMap((u) => u.cando);
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const vision = { scene, candos: picked };
  const save = async () => {
    const e = visionEvent([vision]);
    if (e) await append(e);
    onNext();
  };
  return (
    <form class="welcome-step">
      <h2>{t('welcome.vision_title')}</h2>
      <p>{t('welcome.vision_help')}</p>
      <p class="field">
        <label for="welcome-vision">{t('welcome.vision_label')}</label>
        <textarea id="welcome-vision" class="text-input" rows={3} value={scene} placeholder={t('welcome.vision_hint')} onInput={(e) => setScene((e.target as HTMLTextAreaElement).value)} />
      </p>
      <fieldset class="vision-picks">
        <legend>{t('welcome.vision_candos')}</legend>
        {candos.map((c) => (
          <label key={c.id} class="check">
            <input type="checkbox" checked={picked.includes(c.id)} onChange={() => toggle(c.id)} /> {c.text_en}
          </label>
        ))}
      </fieldset>
      <Buttons ready={validVision(vision)} onSave={() => void save()} onSkip={onNext} />
    </form>
  );
}
