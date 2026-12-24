/**
 * A deconstruction step (MTH-24): each sentence in Spanish with its audio, the `interlinear` gloss aligned word by
 * word, the English and what it shows. Unscored: one `exposure` (source `deconstruction`) when the step ends.
 */
import { PlayButton } from '../../audio/PlayButton';
import type { SessionRun } from '../../app/session';
import { lexicon } from '../../app/state';
import { glossesFor, resolveTokens } from '../../content/resolve';
import { t } from '../../copy';
import type { Unit } from '../../content/types';
import { SpanishText } from '../../ui/SpanishText';
import { EnglishText } from '../../ui/EnglishText';

export interface DeconstructionProps {
  sentences: NonNullable<Unit['deconstruction']>;
  unit: Unit | undefined;
  activity: string;
  run: SessionRun;
  onDone: () => void;
}

export function DeconstructionRunner({ sentences, unit, activity, run, onDone }: DeconstructionProps) {
  const done = async () => {
    const index = lexicon.value;
    const ids = new Set<string>();
    if (index && unit) {
      for (const s of sentences) {
        for (const r of resolveTokens(s.es, index, unit.id, glossesFor(unit))) if (r.res.kind === 'known' || r.res.kind === 'chunk') ids.add(r.res.id);
      }
    }
    const items = [...ids];
    await run.write({ type: 'exposure', items, source: 'deconstruction', ref: activity });
    onDone();
  };
  return (
    <div>
      <ol class="decon">
        {sentences.map((s, i) => (
          <li key={i} class="card">
            <SpanishText text={s.es} unit={unit} onLookup={run.lookup(activity)} />
            <PlayButton text={s.es} />
            <p class="interlinear">{s.interlinear}</p>
            <p class="meaning">{s.en}</p>
            <p class="muted"><EnglishText text={s.shows_en} /></p>
          </li>
        ))}
      </ol>
      <button type="button" class="btn btn-primary" onClick={() => void done()}>
        {t('common.continue')}
      </button>
    </div>
  );
}
