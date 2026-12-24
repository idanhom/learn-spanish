/**
 * Feedback in one `role="status"` panel that stays mounted across trials, so each change is announced (ARC-28):
 * an icon with its words for screen readers, the message (empty for a correct answer: the form says it, VOI-06),
 * the Spanish model or answer as text with its audio (MEM-08), notes, `explain_en` as the rule note, and at most
 * one earned-achievement line (VOI-06). Shown within 100 ms of submit: everything here is computed synchronously
 * by the pure checker and src/exercises/voice.ts.
 */
import { useEffect, useRef } from 'preact/hooks';
import { manifest } from '../audio/load';
import { heardIn } from '../audio/manifest';
import { properNames } from '../audio/phrases';
import { course } from '../content';
import { PlayButton } from '../audio/PlayButton';
import { t } from '../copy';
import type { Unit } from '../content/types';
import { EnglishText } from '../ui/EnglishText';
import { SpanishText } from '../ui/SpanishText';
import type { FeedbackView, Tone } from './api';

/** Names keep their capital in a carrier phrase shown as "Heard in" (S37). */
const NAMES = properNames(course);

const ICON: Record<Tone, string> = { correct: '✓', prompt: '!', model: '✗', info: 'i' };

export interface FeedbackPanelProps {
  view: FeedbackView | null;
  achievement?: string | null | undefined;
  showExplain: boolean;
  unit: Unit | undefined;
  name: string;
  rate: 1 | 0.85 | 0.75;
  rotation: number;
  onLookup: (items: string[], token: string) => void;
}

function Icon({ tone }: { tone: Tone }) {
  return (
    <>
      <span class="fb-icon" aria-hidden="true">
        {ICON[tone]}
      </span>
      <span class="visually-hidden">{t(`feedback.sr.${tone}`)}</span>{' '}
    </>
  );
}

export function FeedbackPanel({ view, achievement, showExplain, unit, name, rate, rotation, onLookup }: FeedbackPanelProps) {
  const lead = view?.message ?? '';
  // The main button stays at the bottom, so focus on it no longer brings a verdict below the fold into view.
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (view) panel.current?.scrollIntoView({ block: 'nearest' });
  }, [view]);
  // S37: a short answer is heard inside a phrase; the phrase shows under the form, as on the new-word card (S34).
  const phrase = view?.audio ? heardIn(manifest.value, view.audio, NAMES) : undefined;
  return (
    <section ref={panel} class={`feedback${view ? ` tone-${view.tone}` : ''}`} role="status" aria-live="polite">
      {view && (
        <>
          {(lead || !view.spanish) && (
            <p class="fb-msg">
              <Icon tone={view.tone} />
              {view.authored ? <EnglishText text={lead} /> : lead}
            </p>
          )}
          {view.spanish && (
            <div class="fb-form">
              {!lead && <Icon tone={view.tone} />}
              <SpanishText text={view.spanish} unit={unit} name={name} onLookup={onLookup} class="fb-es" />
            </div>
          )}
          {view.audio && <PlayButton text={view.audio} voice={view.voice} rate={rate} rotation={rotation} autoPlay={1} quiet={view.quiet} />}
          {phrase && (
            <div class="heard-in">
              <p class="muted">{t('exercise.heard_in')}</p>
              <SpanishText text={phrase} unit={unit} name={name} onLookup={onLookup} />
            </div>
          )}
          {view.notes?.map((n, i) => (
            <p key={i} class="fb-note">
              {n}
            </p>
          ))}
          {view.detail}
          {view.explain && (view.tone !== 'correct' || showExplain) && <p class="fb-explain"><EnglishText text={view.explain} /></p>}
          {achievement && <p class="fb-achievement">{achievement}</p>}
        </>
      )}
    </section>
  );
}
