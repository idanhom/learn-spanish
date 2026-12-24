/**
 * The Grammar row at the bottom of a speech bubble and the card it opens (S62). It is quiet, names the forms it
 * compares, opens only when tapped, and closes with the same tap; the line stays on screen above it. Opening it is
 * logged (`exposure`, source `grammar`) and never graded.
 */
import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { events } from '../app/state';
import { PlayButton } from '../audio/PlayButton';
import type { Unit } from '../content/types';
import { t } from '../copy';
import { NoteBody } from '../screens/session/GrammarIntro';
import { SpanishText } from '../ui/SpanishText';
import { opened, type PatternCard } from './pattern';
import { EnglishText } from '../ui/EnglishText';

export interface GrammarRowProps {
  card: PatternCard;
  /** One sentence about this moment of the story */
  here?: string | undefined;
  open: boolean;
  onToggle: () => void;
  unit: Unit | undefined;
  onLookup: (items: string[], token: string) => void;
}

export function GrammarRow({ card, here, open, onToggle, unit, onLookup }: GrammarRowProps) {
  const { pattern, note, later } = card;
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const read = !open && opened(events.value, pattern.id);
  // The main button is fixed at the bottom of the screen and would cover a card opened low down.
  useLayoutEffect(() => {
    if (open) box.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);
  return (
    <div class={`gram${read ? ' is-read' : ''}`}>
      <button type="button" class="gram-row" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span class="label-tag">{t('grammar.tag')}</span>{' '}
        <span class="gram-topic">
          <span lang="es-MX">{pattern.topic_es}</span>
          {pattern.topic_en && ` · ${pattern.topic_en}`}
        </span>
        {read && <span class="gram-check"><span aria-hidden="true">✓</span><span class="visually-hidden">{t('grammar.read')}</span></span>}
        <span class="gram-chev" aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <div id={id} class="gram-card" ref={box} hidden={!open}>
        {open && (
          <>
            <ul class="gram-rows">
              {pattern.rows.map((r) => (
                <li key={r.es}>
                  <div>
                    <SpanishText text={r.es} highlight={r.mark} unit={unit} onLookup={onLookup} />
                    <p class="meaning">{r.en}</p>
                  </div>
                  <PlayButton text={r.es} compact />
                </li>
              ))}
            </ul>
            {note?.essence_en
              ? <p class="essence"><strong class="essence-label">{t('grammar.in_short')}</strong><span><EnglishText text={note.essence_en} /></span></p>
              : <p class="gram-say"><EnglishText text={pattern.say_en} /></p>}
            {here && <p class="gram-say"><strong>{t('grammar.here')}</strong> <EnglishText text={here} /></p>}
            {later && <p class="note">{later.in === 'here' ? t('grammar.later_here') : t('grammar.later_unit', { title: later.title })}</p>}
            {note && (
              <>
                <button type="button" class="btn btn-small" aria-expanded={full} onClick={() => setFull(!full)}>{t(full ? 'grammar.hide' : 'grammar.show')}</button>
                {full && <NoteBody grammar={note} />}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
