/**
 * What the dialogue shows of each line (mechanics "Dialogue engine", SPK-21, SYL-10, LIS-23, S13): the partner line
 * playing now (the speaker's name, a tú or usted tag, the clip in the speaker's voice, captions or "Show text" in a
 * check run, English after it played; it moves on when the clip ends or on Continue), the lines already said, and
 * the partner's recast after a third unclear answer (prompt before recast, SPK-16). A line the learner typed has no
 * clip: "Hear what you wrote" speaks it with a local voice (SPE-02), never a generated clip.
 */
import { useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { LEARNER_VOICE, voiceOf } from '../../audio/manifest';
import { course } from '../../content';
import type { Unit } from '../../content/types';
import { t } from '../../copy';
import { speakerName } from '../../story/Lines';
import { SpanishText } from '../../ui/SpanishText';
import { HearIt } from '../../voices/HearIt';
import type { Entry } from './useDialogueRun';
import { EnglishText } from '../../ui/EnglishText';

type Lookup = (items: string[], token: string) => void;
const REGISTER: Record<string, string> = { tu: 'tú', usted: 'usted', ustedes: 'ustedes' };

export function RegisterTag({ register }: { register?: string | undefined }) {
  const word = register ? REGISTER[register] : undefined;
  if (!word) return null;
  return (
    <span class="tag" title={t('dialogue.register_title', { register: word })}>
      <span class="visually-hidden">{t('dialogue.register_title', { register: word })}</span>
      <span aria-hidden="true" lang="es-MX">{word}</span>
    </span>
  );
}

export interface PartnerNowProps {
  entry: Omit<Entry, 'key'>;
  unit: Unit;
  dialogue: string;
  captions: boolean;
  /** Natural speed only (check runs) */
  natural: boolean;
  onLookup: Lookup;
  onShowText?: (() => void) | undefined;
  /** `played` is true when the clip ended (auto-advance), false on Continue before it did */
  onNext: (played: boolean) => void;
}

export function PartnerNow({ entry, unit, dialogue, captions, natural, onLookup, onShowText, onNext }: PartnerNowProps) {
  const [played, setPlayed] = useState(false);
  const [en, setEn] = useState(false);
  const voice = voiceOf(course.cast, entry.speaker);
  return (
    <div class={`talk-line talk-partner is-current${entry.repair ? ' is-repair' : ''}`}>
      <p class="line-speaker">
        <span lang="es-MX">{speakerName(entry.speaker)}</span> <RegisterTag register={entry.register} />
      </p>
      {captions ? (
        <SpanishText text={entry.es} unit={unit} scope={{ dialogue }} onLookup={onLookup} class="line-es" />
      ) : (
        <div class="btn-row">
          <span class="muted">{t('dialogue.text_hidden')}</span>
          {onShowText && (
            <button type="button" class="btn btn-small" onClick={onShowText}>
              {t('common.show_text')}
            </button>
          )}
        </div>
      )}
      <div class="btn-row">
        <PlayButton text={entry.es} voice={voice} rate={natural ? 1 : undefined} autoPlay={1} onEnded={() => {
          setPlayed(true);
          onNext(true);
        }} />
        {entry.en && (
          <button type="button" class="btn btn-small" aria-pressed={en} aria-label={t('common.english_name')} disabled={!played} onClick={() => setEn(!en)}>
            {t('common.english')}
          </button>
        )}
        <button type="button" class="btn btn-primary" onClick={() => onNext(played)}>
          {t('common.continue')}
        </button>
      </div>
      {en && played && entry.en && <p class="line-en" lang="en">{entry.en}</p>}
    </div>
  );
}

/** A line already said: partner lines keep their English (they have played), learner lines show as "You". */
export interface SaidLineProps {
  entry: Entry;
  unit: Unit;
  dialogue: string;
  captions: boolean;
  natural: boolean;
  onLookup: Lookup;
}

export function SaidLine({ entry, unit, dialogue, captions, natural, onLookup }: SaidLineProps) {
  const [en, setEn] = useState(false);
  // LIS-23: a partner line skipped with Continue opens its English only after it is played again.
  const [heard, setHeard] = useState(entry.played === true);
  const learner = entry.who === 'learner';
  return (
    <li class={`talk-line${learner ? ' line-learner' : ' talk-partner'}`}>
      <p class="line-speaker">
        <span lang={learner ? 'en' : 'es-MX'}>{speakerName(entry.speaker)}</span> {!learner && <RegisterTag register={entry.register} />}
      </p>
      {entry.english ? (
        <p class="line-es" lang="en">{entry.es}</p>
      ) : learner || captions ? (
        <SpanishText text={entry.es} unit={unit} scope={{ dialogue }} onLookup={onLookup} class="line-es" />
      ) : (
        <p class="muted">{t('dialogue.text_hidden')}</p>
      )}
      {learner && !entry.english && !entry.typed && <PlayButton text={entry.es} voice={LEARNER_VOICE} quiet />}
      {learner && !entry.english && entry.typed && <HearIt text={entry.es} label={t('dialogue.hear_typed')} />}
      {!learner && (
        <div class="btn-row">
          <PlayButton text={entry.es} voice={voiceOf(course.cast, entry.speaker)} rate={natural ? 1 : undefined} quiet onEnded={() => setHeard(true)} />
          {entry.en && (
            <button type="button" class="btn btn-small" aria-pressed={en} aria-label={t('common.english_name')} disabled={!heard} title={heard ? undefined : t('story.en_locked')} onClick={() => setEn(!en)}>
              {t('common.english')}
            </button>
          )}
        </div>
      )}
      {en && heard && entry.en && <p class="line-en" lang="en">{entry.en}</p>}
      {entry.note && <p class="note-block talk-note"><EnglishText text={entry.note} /></p>}
    </li>
  );
}

export function Recast({ model, unit, dialogue, onLookup, onTake }: { model: string; unit: Unit; dialogue: string; onLookup: Lookup; onTake: () => void }) {
  return (
    <div class="card recast">
      <p class="fb-msg">{t('dialogue.recast_intro')}</p>
      <SpanishText text={model} unit={unit} scope={{ dialogue }} onLookup={onLookup} class="model-text" />
      <PlayButton text={model} voice={LEARNER_VOICE} />
      <p>{t('dialogue.say_then_tap')}</p>
      <button type="button" class="option-btn" onClick={onTake}>
        <SpanishText text={model} inline />
      </button>
    </div>
  );
}
