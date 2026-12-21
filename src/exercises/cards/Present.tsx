/**
 * Introduction, present once (VOC-08, MTH-08, MEM-17, MEM-18): Spanish with its article, the image if any, the
 * English gloss inline, `function_en` for chunks, the example if any; the audio plays twice (VOC-08, in two voices,
 * LIS-25) with a pause between, and the first new words say why. A word with an audio phrase plays once, then the
 * phrase plays as a use of it, shown with its English and, for another form of the word, a note that ties the two (S47).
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
import { lexemeAudio } from '../texts';
import { trialLexeme } from './lexeme';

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
  return (
    <div class="item item-present">
      <p class="label-tag">{t('exercise.new_word')}</p>
      {p.image && <Picture image={p.image} alt={p.gloss_en} />}
      <SpanishText text={lx.feminine ? `${p.es}, la ${lx.feminine}` : p.es} unit={api.env.unit} onLookup={api.lookup} class="present-es" />
      <p class="meaning">{p.gloss_en}</p>
      {p.function_en && <p class="muted">{p.function_en}</p>}
      <PlayButton text={lexemeAudio(lx)} rotation={api.env.rotation} rate={api.rate()} autoPlay={wordPlays} gapMs={INTRO_AUDIO_GAP_MS} onEnded={wordEnded} />
      {first && <CarrierNote text={lexemeAudio(lx)} brief />}
      {lx.audio_es && (
        <div class="heard-in">
          <p class="muted">{t(use ? 'exercise.in_use' : 'exercise.heard_in')}</p>
          <SpanishText text={lx.audio_es} unit={api.env.unit} onLookup={api.lookup} />
          {lx.audio_en && <p class="meaning">{lx.audio_en}</p>}
          {lx.audio_note_en && <p class="muted">{lx.audio_note_en}</p>}
          {use && <PlayButton key={useNow ? 'auto' : 'wait'} text={use} rate={api.rate()} autoPlay={useNow ? 1 : 0} />}
        </div>
      )}
      {wordPlays > 1 && first && <p class="muted">{t('exercise.played_twice')}</p>}
      {p.example && (
        <div class="example">
          <p class="muted">{t('exercise.example')}</p>
          <SpanishText text={p.example.es} unit={api.env.unit} onLookup={api.lookup} />
          <p class="meaning">{p.example.en}</p>
          <PlayButton text={p.example.es} rate={api.rate()} />
        </div>
      )}
    </div>
  );
}
