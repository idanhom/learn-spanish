/**
 * A Spanish stimulus (mechanics "Text, captions and speed by context"): its clip, played once when the trial
 * renders (audio is unlocked by the session's first tap, SPE-05), with replays and slow-down where allowed, and
 * its text: shown for reading items, hidden until answered for listening items (LIS-24, S13). Tokens become
 * tappable for a gloss once the item is answered (APP-07).
 */
import { CarrierNote } from '../audio/CarrierNote';
import { PlayButton } from '../audio/PlayButton';
import { RateControl } from '../audio/RateControl';
import { t } from '../copy';
import { SpanishText } from '../ui/SpanishText';
import { firstWords } from '../planner/intro';
import type { TrialApi } from './api';

export interface StimulusProps {
  api: TrialApi;
  /** Text shown (may hold `___` or `{name}`) */
  text: string;
  /** Clip text, when it differs from the shown text; null for no audio */
  audio?: string | null | undefined;
  /** Text hidden until answered */
  hidden?: boolean | undefined;
  answered: boolean;
  autoPlay?: boolean | undefined;
  voice?: string | undefined;
  /** Audio controls only (the text shows elsewhere, as in spot the word) */
  noText?: boolean | undefined;
}

export function Stimulus({ api, text, audio, hidden, answered, autoPlay, voice, noText }: StimulusProps) {
  const clip = audio === null ? undefined : (audio ?? text);
  const showText = !hidden || answered;
  return (
    <div class="stimulus">
      {clip && (
        <div class="btn-row">
          <PlayButton text={clip} voice={voice} rotation={api.env.rotation} rate={api.rate()} autoPlay={autoPlay ? 1 : 0} />
          <RateControl hidden={!api.env.slow} />
        </div>
      )}
      {clip && firstWords(api.env.events) && <CarrierNote text={clip} brief />}
      {noText ? null : showText ? (
        <SpanishText text={text} glossable={answered} unit={api.env.unit} name={api.env.learnerName} onLookup={api.lookup} class="stimulus-text" />
      ) : (
        <p class="muted">{t('exercise.hidden_text')}</p>
      )}
    </div>
  );
}
