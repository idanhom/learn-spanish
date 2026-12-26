/**
 * Story lines (story player steps 2 and 3): each line with its speaker (learner lines on the right as "You"), its
 * inline image, the Spanish caption with every token tappable for a gloss (APP-07; captions on by default, S13),
 * and an "EN" control that unlocks once the line has played (LIS-23). `LinesPlayer` adds the sequence controls:
 * play or pause, replay line, previous line, and the rate.
 */
import { signal } from '@preact/signals';
import { events } from '../app/state';
import { RateControl } from '../audio/RateControl';
import { voiceOf } from '../audio/manifest';
import { course } from '../content';
import type { Line, Unit } from '../content/types';
import { t } from '../copy';
import { Picture } from '../exercises/Picture';
import { SpanishText } from '../ui/SpanishText';
import { useEffect, useState } from 'preact/hooks';
import { useLineSequence, type LineSequence } from './useLineSequence';

/** The learner has looked a word up before: the tap hint has done its job (S29, shown until used once). */
const looked = (): boolean => events.value.some((e) => e.type === 'exposure' && e.source === 'lookup');
/** S29: the English-note instruction shows until the learner has finished a first episode. */
const episodeDone = (): boolean => events.value.some((e) => e.type === 'step' && e.kind === 'episode' && e.completed);

export function speakerName(id: string | undefined): string {
  if (id === 'learner') return t('common.you');
  return course.cast.find((c) => c.id === id)?.name ?? t('story.narrator');
}

export interface LineViewProps {
  line: Line;
  n: number;
  unit: Unit;
  played: boolean;
  current?: boolean | undefined;
  captions: boolean;
  onLookup: (items: string[], token: string) => void;
  /** Gloss scope: the episode (default) or a dialogue (a pretask's model exchange) */
  scope?: { dialogue?: string; episode?: boolean } | undefined;
}

const EPISODE = { episode: true };

/**
 * The story's English switch (LIS-23): once on, every line that has played shows its English, across the scenes of
 * one episode (the story player turns it off when it opens). Never with captions hidden (LIS-24). A line's own EN
 * button overrides it for that line.
 */
export const englishOn = signal(false);

export function LineView({ line, n, unit, played, current, captions, onLookup, scope = EPISODE }: LineViewProps) {
  const [own, setEn] = useState<boolean | null>(null);
  const en = own ?? (captions && englishOn.value);
  const learner = line.speaker === 'learner';
  return (
    <li class={`line${learner ? ' line-learner' : ''}${current ? ' is-current' : ''}`} aria-current={current ? 'true' : undefined}>
      <p class="line-speaker">
        <span lang={learner ? 'en' : 'es-MX'}>{speakerName(line.speaker)}</span>
        {current && <span class="visually-hidden"> {t('story.now_playing')}</span>}
      </p>
      {line.image && <Picture image={line.image} alt="" />}
      {captions ? (
        <SpanishText text={line.es} unit={unit} scope={scope} onLookup={onLookup} class="line-es" />
      ) : (
        <p class="muted">{t('story.line_hidden', { n })}</p>
      )}
      {line.en && (
        <div class="btn-row">
          <button type="button" class="btn btn-small" aria-pressed={en} aria-label={t('common.english_name')} disabled={!played} title={played ? undefined : t('story.en_locked')} onClick={() => setEn(!en)}>
            {t('common.english')}
          </button>
        </div>
      )}
      {en && played && <p class="line-en" lang="en">{line.en}</p>}
    </li>
  );
}

export function SequenceControls({ seq, slow }: { seq: LineSequence; slow: boolean }) {
  return (
    <div class="btn-row player-controls">
      {seq.playing ? (
        <button type="button" class="btn btn-primary" onClick={seq.pause}>
          {t('story.pause')}
        </button>
      ) : (
        <button type="button" class="btn btn-primary" onClick={seq.play}>
          <span aria-hidden="true">{'▶'}</span> {t(seq.finished ? 'story.play_again' : seq.played.size ? 'story.resume' : 'common.play')}
        </button>
      )}
      <button type="button" class="btn btn-small" disabled={seq.current < 0} onClick={seq.replay}>
        {t('story.replay_line')}
      </button>
      <button type="button" class="btn btn-small" disabled={seq.current < 1} onClick={seq.previous}>
        {t('story.previous_line')}
      </button>
      <RateControl hidden={!slow} />
    </div>
  );
}

export interface LinesPlayerProps {
  lines: readonly Line[];
  unit: Unit;
  captions?: boolean | undefined;
  onLookup: (items: string[], token: string) => void;
  /** Called once when every line has played */
  onFinished?: (() => void) | undefined;
  scope?: { dialogue?: string; episode?: boolean } | undefined;
}

export function LinesPlayer({ lines, unit, captions = true, onLookup, onFinished, scope }: LinesPlayerProps) {
  const seq = useLineSequence(lines.map((l) => ({ text: l.es, voice: voiceOf(course.cast, l.speaker) })));
  useEffect(() => {
    if (seq.finished) onFinished?.();
  }, [seq.finished]);
  return (
    <div class="lines">
      <SequenceControls seq={seq} slow />
      {!seq.finished && !episodeDone() && <p class="note">{t('story.en_locked')}</p>}
      {captions && !looked() && <p class="note">{t('story.tap_hint')}</p>}
      {captions && lines.some((l) => l.en) && (
        <label class="check story-english">
          <input type="checkbox" checked={englishOn.value} onChange={(e) => { englishOn.value = (e.target as HTMLInputElement).checked; }} />{' '}
          {t('story.english_all')}
        </label>
      )}
      <ol class="line-list">
        {lines.map((l, i) => (
          <LineView key={i} line={l} n={i + 1} unit={unit} played={seq.played.has(i)} current={seq.playing && seq.current === i} captions={captions} onLookup={onLookup} scope={scope} />
        ))}
      </ol>
    </div>
  );
}
