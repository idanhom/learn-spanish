/**
 * A grammar note (mechanics "Activity kinds", teacher-voice "Density"; MTH-19, GRM-06, S26): `explanation_en` one
 * paragraph per block (DEN-04), the examples with the `highlight` span marked (underlined too, not colour alone),
 * each voiced and glossable, `contrast_note_en` as its own short block (DEN-13), and `essence_en` on its own line,
 * marked "In short", as the last thing before the first practice item (DEN-16, VOI-18). Once the point passed
 * MEM-20, or on a re-encounter, the note opens collapsed to the title and essence with the full note one tap away
 * (DEN-19); it never folds before it was shown once. Only the Spanish examples have audio: English is never
 * voiced, so nothing narrates the note while it is on screen (DEN-17).
 */
import { useState } from 'preact/hooks';
import { PlayButton } from '../../audio/PlayButton';
import { t } from '../../copy';
import type { Grammar, Unit } from '../../content/types';
import { noteParagraphs, noteView } from '../../planner/grammar';
import { SpanishText } from '../../ui/SpanishText';
import { EnglishText } from '../../ui/EnglishText';

export interface GrammarIntroProps {
  grammar: Grammar;
  /** The note was shown in a completed step before (MTH-19) */
  shown: boolean;
  /** The point met the MEM-20 threshold (DEN-19) */
  passed?: boolean | undefined;
  /** A MEM-12 re-encounter: the note opens collapsed */
  reencounter?: boolean | undefined;
  /** Inside a scene: the examples and the essence, with the explanation one tap away (S50) */
  brief?: boolean | undefined;
  /** Say where notes come back in scenes (S62), until a Grammar row was opened once */
  hint?: boolean | undefined;
  unit: Unit | undefined;
  onLookup: (items: string[], token: string) => void;
}

const Paragraphs = ({ text }: { text: string }) => <>{noteParagraphs(text).map((p, i) => <p key={i} class="note-para"><EnglishText text={p} /></p>)}</>;

function Contrast({ text }: { text: string | undefined }) {
  if (!text) return null;
  return (
    <aside class="note-block contrast-note">
      <p class="note-label">{t('grammar.contrast')}</p>
      <p><EnglishText text={text} /></p>
    </aside>
  );
}

/** The explanation and the comparison with English, without title, examples or essence (the card of a Grammar row, S62) */
export function NoteBody({ grammar }: { grammar: Grammar }) {
  return (
    <>
      <Paragraphs text={grammar.explanation_en} />
      <Contrast text={grammar.contrast_note_en} />
    </>
  );
}

export function GrammarIntro({ grammar, shown, passed, reencounter, brief, hint, unit, onLookup }: GrammarIntroProps) {
  const view = noteView({ shown, passed: passed === true, reencounter });
  const [open, setOpen] = useState(!brief && view.mode === 'full');
  return (
    <section class="card grammar">
      {brief && <p class="label-tag">{t('grammar.tag')}</p>}
      <h3>{grammar.title_en}</h3>
      {(view.foldable || brief) && (
        <button type="button" class="btn btn-small" aria-expanded={open} onClick={() => setOpen(!open)}>
          {t(open ? 'grammar.hide' : 'grammar.show')}
        </button>
      )}
      {open && <Paragraphs text={grammar.explanation_en} />}
      {(open || brief) && (
        <>
          <h4>{t('grammar.examples')}</h4>
          <ul class="examples">
            {grammar.examples.map((ex, i) => (
              <li key={i}>
                <SpanishText text={ex.es} highlight={ex.highlight} unit={unit} onLookup={onLookup} />
                <p class="meaning">{ex.en}</p>
                <PlayButton text={ex.es} />
              </li>
            ))}
          </ul>
          {open && <Contrast text={grammar.contrast_note_en} />}
        </>
      )}
      {grammar.essence_en && (
        <p class="essence">
          <strong class="essence-label">{t('grammar.in_short')}</strong>
          <span><EnglishText text={grammar.essence_en} /></span>
        </p>
      )}
      {hint && <p class="note">{t('grammar.row_hint')}</p>}
    </section>
  );
}
