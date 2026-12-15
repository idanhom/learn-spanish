/**
 * Before and after a run (mechanics "Dialogue engine"; SPK-20, MOT-04, SLA-18): the success conditions as a
 * checklist (icon and words, never colour alone), the intro with the goal, the information-gap setup and, for the
 * anchor task, its outcome and pass line; the name question (asked once, stored on this device as a `settings`
 * event); the end screen that ticks the conditions, names what the learner did and offers another run; and the
 * card of an errand conversation's rare words (S42).
 */
import { useState } from 'preact/hooks';
import { LEARNER_NAME_DEFAULT } from '../../config';
import type { AnchorTask, CardWord, Dialogue } from '../../content/types';
import { t } from '../../copy';
import { cardWords, runSummary } from '../../dialogue';
import { Picture } from '../../exercises/Picture';
import { SpanishField } from '../../exercises/SpanishField';
import type { Level } from '../../store/events';

export function Checklist({ items }: { items: { id: string; text_en: string; met: boolean }[] }) {
  return (
    <ul class="checklist">
      {items.map((c) => (
        <li key={c.id} class={c.met ? 'is-met' : ''}>
          <span class="check-icon" aria-hidden="true">{c.met ? '✓' : '○'}</span>
          <span class="visually-hidden">{t(c.met ? 'dialogue.condition_met' : 'dialogue.condition_open')}: </span>
          {c.text_en}
        </li>
      ))}
    </ul>
  );
}

/**
 * The card of a conversation (S42): its rare words with their English and, where one picture names the word, the
 * picture. Open on the before-run screen; during the run it is one tap away and closed, so it does not sit between
 * the learner and the listening. A card word is shown, not voiced: the learner hears it in the lines that use it.
 * Card words are never review items.
 */
export function WordCard({ words, open = false }: { words: CardWord[]; open?: boolean }) {
  if (words.length === 0) return null;
  return (
    <details class="word-card note-block" open={open}>
      <summary>{t('dialogue.card_title')}</summary>
      <ul class="word-card-list">
        {words.map((w) => (
          <li key={w.es}>
            {w.image && <Picture image={w.image} alt="" />}
            <span class="word-card-es" lang="es-MX">{w.es}</span>
            <span class="word-card-en">{w.gloss_en}</span>
          </li>
        ))}
      </ul>
      <p class="note">{t('dialogue.card_note')}</p>
    </details>
  );
}

export interface IntroProps {
  dialogue: Dialogue;
  anchor?: { task: AnchorTask; run: 'attempt' | 'repeat' } | undefined;
  /** The conversation of an errand step: say that the lines are heard, not shown (S43) */
  errand?: boolean | undefined;
  level: Level;
  /** Ask the learner's name before the first run that uses it */
  askName: boolean;
  /** The unit setting's picture and name (SPK-21) */
  setting?: { image?: string | undefined; name_es: string } | undefined;
  onStart: (name?: string) => void;
}

export function DialogueIntro({ dialogue, anchor, errand, level, askName, setting, onStart }: IntroProps) {
  const [name, setName] = useState('');
  return (
    <div class="talk-intro">
      <h3>{dialogue.title_en}</h3>
      {setting && (
        <div class="scene-setting">
          {setting.image && <Picture image={setting.image} alt="" />}
          <p class="scene-caption" lang="es-MX">{setting.name_es}</p>
        </div>
      )}
      {anchor && <p class="label-tag">{t(`dialogue.${anchor.run}`)}</p>}
      <p>{anchor?.task.goal_en ?? dialogue.goal_en}</p>
      {dialogue.setup_en && (
        <div class="note-block">
          <p class="label-tag">{t('dialogue.setup')}</p>
          <p>{dialogue.setup_en}</p>
        </div>
      )}
      <p class="label-tag">{t('dialogue.success')}</p>
      <Checklist items={dialogue.success.map((s) => ({ ...s, met: false }))} />
      {errand && <p class="note-block">{t('dialogue.errand_intro')}</p>}
      <WordCard words={cardWords(dialogue)} open />
      {anchor && (
        <div class="card">
          <p><strong>{t('dialogue.outcome')}</strong> {anchor.task.outcome_en}</p>
          <p><strong>{t('dialogue.pass')}</strong> {anchor.task.pass_en}</p>
        </div>
      )}
      <p class="muted">{t(`dialogue.start_level.${level}`)}</p>
      {askName && (
        <div class="card">
          <p>{t('dialogue.ask_name')}</p>
          <SpanishField value={name} onInput={setName} onSubmit={() => onStart(name.trim() || LEARNER_NAME_DEFAULT)} label={t('dialogue.name_label')} />
          <p class="note">{t('dialogue.name_note', { name: LEARNER_NAME_DEFAULT })}</p>
        </div>
      )}
      <button type="button" class="btn btn-primary" onClick={() => onStart(askName ? name.trim() || LEARNER_NAME_DEFAULT : undefined)}>
        {t('dialogue.start')}
      </button>
    </div>
  );
}

export interface EndProps {
  dialogue: Dialogue;
  conditions: { id: string; text_en: string; met: boolean }[];
  met: string[];
  lowest: Level;
  spoken: boolean;
  /** Levels the learner may pick for another run */
  levels: Level[];
  /** A check run result line, when this was the check */
  check?: 'passed' | 'practice' | 'missed' | undefined;
  onAgain: (level: Level) => void;
  onContinue: () => void;
}

export function DialogueEnd({ dialogue, conditions, met, lowest, spoken, levels, check, onAgain, onContinue }: EndProps) {
  const s = runSummary(dialogue, met, lowest, spoken);
  const [level, setLevel] = useState<Level>(levels[levels.length - 1] ?? 'scripted');
  return (
    <div class="talk-end">
      <h3 tabIndex={-1}>{t(s.success ? 'dialogue.end_success' : 'dialogue.end_open')}</h3>
      <Checklist items={conditions} />
      {s.done.length > 0 && <p>{t(`dialogue.${s.levelKey}`)}</p>}
      {s.spoken && <p>{t('dialogue.spoken')}</p>}
      {check && <p class="note-block">{t(`dialogue.check_${check}`)}</p>}
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={onContinue}>
          {t('common.continue')}
        </button>
      </div>
      <fieldset class="selfcheck">
        <legend>{t('dialogue.run_again')}</legend>
        <div class="btn-row">
          {levels.map((l) => (
            <button key={l} type="button" class="btn btn-small" aria-pressed={level === l} onClick={() => setLevel(l)}>
              {t(`dialogue.levels.${l}`)}
            </button>
          ))}
          <button type="button" class="btn" onClick={() => onAgain(level)}>
            {t('dialogue.run_again_go')}
          </button>
        </div>
      </fieldset>
    </div>
  );
}
