/**
 * Introduction, present once (VOC-08, MTH-08, MEM-17, MEM-18): Spanish with its article, the image if any, the
 * English gloss inline, `function_en` for chunks, the example if any; the audio plays twice (VOC-08, in two voices,
 * LIS-25) with a pause between, and the first new words say why. A word with an audio phrase plays once, then the
 * phrase plays as a use of it, shown with its English and, for another form of the word, a note that ties the two (S47).
 * One sentence shows: that phrase, or else the example; with both, the example waits behind "More" (S55).
 * Writes one `exposure` (source `intro`), which starts the item's recognition cards. Study only: Next follows.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { CarrierNote } from '../../audio/CarrierNote';
import { PlayButton } from '../../audio/PlayButton';
import { INTRO_AUDIO_GAP_MS } from '../../config';
import { t } from '../../copy';
import { firstWords, presentation } from '../../planner/intro';
import { SpanishText } from '../../ui/SpanishText';
import type { RendererProps } from '../api';
import { Picture } from '../Picture';
import { lexemeAudio, lexemeText } from '../texts';
import { trialLexeme } from './lexeme';
import { EnglishText } from '../../ui/EnglishText';

export function Present({ api }: RendererProps) {
  const lx = trialLexeme(api);
  // Why the word plays twice, said on the first new words only (S29: an instruction shows until it has been used).
  // Counted once, before this card writes its own exposure.
  const [first] = useState(() => firstWords(api.env.events));
  useEffect(() => {
    if (!lx) return;
    void api.write({ type: 'exposure', items: [lx.id], source: 'intro', ref: api.env.stepRef });
    api.finish({ correct: true });
  }, []);
  // The phrase follows the word after a pause, once.
  const [useNow, setUseNow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!lx) return null;
  const p = presentation(lx);
  const use = lx.kind === 'word' ? lx.audio_es : undefined;
  const wordPlays = use ? Math.min(1, p.audioPlays) : p.audioPlays;
  const wordEnded = () => {
    if (use && wordPlays > 0) timer.current ??= setTimeout(() => setUseNow(true), INTRO_AUDIO_GAP_MS);
  };
  const example = p.example && (
    <>
      <div class="line-play">
        <SpanishText text={p.example.es} unit={api.env.unit} onLookup={api.lookup} />
        <PlayButton text={p.example.es} rate={api.rate()} />
      </div>
      <p class="meaning">{p.example.en}</p>
    </>
  );
  return (
    <div class="item item-present">
      {p.image && <Picture image={p.image} alt={p.gloss_en} />}
      <div class="line-play">
        <SpanishText text={lexemeText(lx)} unit={api.env.unit} onLookup={api.lookup} class="present-es" />
        <PlayButton text={lexemeAudio(lx)} rotation={api.env.rotation} rate={api.rate()} autoPlay={wordPlays} gapMs={INTRO_AUDIO_GAP_MS} onEnded={wordEnded} />
      </div>
      <p class="present-en">{p.gloss_en}</p>
      {p.function_en && <p class="muted"><EnglishText text={p.function_en} /></p>}
      {first && <CarrierNote text={lexemeAudio(lx)} brief />}
      {wordPlays > 1 && first && <p class="muted">{t('exercise.played_twice')}</p>}
      {lx.audio_es ? (
        <div class="in-use">
          <p class="muted">{t(use ? 'exercise.in_use' : 'exercise.heard_in')}</p>
          <div class="line-play">
            <SpanishText text={lx.audio_es} unit={api.env.unit} onLookup={api.lookup} />
            {use && <PlayButton key={useNow ? 'auto' : 'wait'} text={use} rate={api.rate()} autoPlay={useNow ? 1 : 0} />}
          </div>
          {lx.audio_en && <p class="meaning">{lx.audio_en}</p>}
          {lx.audio_note_en && <p class="muted"><EnglishText text={lx.audio_note_en} /></p>}
        </div>
      ) : example && <div class="in-use">{example}</div>}
      {lx.audio_es && example && (
        <details class="more">
          <summary>{t('exercise.more_example')}</summary>
          {example}
        </details>
      )}
    </div>
  );
}
