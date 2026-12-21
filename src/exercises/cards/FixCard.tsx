/**
 * Error notebook fix card (ASM-21, APP-21): the review shows the original prompt or partner line and the form the
 * learner gave, and asks for the corrected form, typed, with the full ladder in a form-recall context.
 */
import { t } from '../../copy';
import { parseCardId } from '../../scheduler/cards';
import type { RendererProps } from '../api';
import { TypedLadder } from '../TypedLadder';
import { SpanishText } from '../../ui/SpanishText';

export function FixCard({ api }: RendererProps) {
  const id = parseCardId(api.trial.card ?? '').item;
  const entry = api.env.events.find((e) => e.type === 'error' && e.id === id);
  if (entry?.type !== 'error') return null;
  return (
    <div class="item item-fix">
      <p class="prompt">{t('exercise.fix_title')}</p>
      {entry.prompt && <SpanishText text={entry.prompt} unit={api.env.unit} name={api.env.learnerName} onLookup={api.lookup} />}
      <p class="muted">
        {t('exercise.fix_wrong', { wrong: '' })}
        <span lang="es-MX">{entry.wrong}</span>
      </p>
      <TypedLadder api={api} accepted={[entry.corrected]} context="form" model={entry.corrected} quietAudio />
    </div>
  );
}
