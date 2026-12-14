/**
 * Introduction, present once (VOC-08, MTH-08, MEM-17, MEM-18): Spanish with its article, the image if any, the
 * English gloss inline, `function_en` for chunks, the example if any; the audio plays twice (VOC-08, in two voices,
 * LIS-25) with a pause between, and the first new words say why. A short word plays inside its phrase (S34), shown
 * under the word.
 * Writes one `exposure` (source `intro`), which starts the item's recognition cards. Study only: Next follows.
 */
import { useEffect, useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { INTRO_AUDIO_GAP_MS, INTRO_TWICE_NOTE_UNTIL } from '../../config';
import { t } from '../../copy';
import { presentation } from '../../planner/intro';
import { SpanishText } from '../../ui/SpanishText';
import type { RendererProps } from '../api';
import { Picture } from '../Picture';
import { lexemeAudio } from '../texts';
import { trialLexeme } from './lexeme';

export function Present({ api }: RendererProps) {
  const lx = trialLexeme(api);
  // Why the word plays twice, said on the first new words only (S29: an instruction shows until it has been used).
  // Counted once, before this card writes its own exposure.
  const [firstWords] = useState(() => api.env.events.filter((e) => e.type === 'exposure' && e.source === 'intro').length < INTRO_TWICE_NOTE_UNTIL);
  useEffect(() => {
    if (!lx) return;
    void api.write({ type: 'exposure', items: [lx.id], source: 'intro', ref: api.env.stepRef });
    api.finish({ correct: true });
  }, []);
  if (!lx) return null;
  const p = presentation(lx);
  return (
    <div class="item item-present">
      <p class="label-tag">{t('exercise.new_word')}</p>
      {p.image && <Picture image={p.image} alt={p.gloss_en} />}
      <SpanishText text={lx.feminine ? `${p.es}, la ${lx.feminine}` : p.es} unit={api.env.unit} onLookup={api.lookup} class="present-es" />
      <p class="meaning">{p.gloss_en}</p>
      {p.function_en && <p class="muted">{p.function_en}</p>}
      <PlayButton text={lexemeAudio(lx)} rotation={api.env.rotation} rate={api.rate()} autoPlay={p.audioPlays} gapMs={INTRO_AUDIO_GAP_MS} />
      {lx.audio_es && (
        <div class="heard-in">
          <p class="muted">{t('exercise.heard_in')}</p>
          <SpanishText text={lx.audio_es} unit={api.env.unit} onLookup={api.lookup} />
        </div>
      )}
      {p.audioPlays > 1 && firstWords && <p class="muted">{t('exercise.played_twice')}</p>}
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
