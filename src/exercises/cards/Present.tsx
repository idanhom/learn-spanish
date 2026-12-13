/**
 * Introduction, present once (VOC-08, MTH-08, MEM-17, MEM-18): Spanish with its article, the image if any, the
 * English gloss inline, `function_en` for chunks, the example if any; the audio plays twice (in two voices, LIS-25).
 * Writes one `exposure` (source `intro`), which starts the item's recognition cards. Study only: Next follows.
 */
import { useEffect } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { t } from '../../copy';
import { presentation } from '../../planner/intro';
import { SpanishText } from '../../ui/SpanishText';
import type { RendererProps } from '../api';
import { Picture } from '../Picture';
import { lexemeAudio } from '../texts';
import { trialLexeme } from './lexeme';

export function Present({ api }: RendererProps) {
  const lx = trialLexeme(api);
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
      <PlayButton text={lexemeAudio(lx)} rotation={api.env.rotation} rate={api.rate()} autoPlay={p.audioPlays} />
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
