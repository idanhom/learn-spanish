/**
 * One renderer per trial: the 13 item types, the introduction sequence (present, recognition, typed meaning, form
 * recall), scheduler cards by direction (a grammar card shows an authored item; a fix card its error entry) and
 * the VOC-13 contrast trial. Meaning cards in the recognition format (low accuracy band, MEM-23) pick from 4.
 */
import type { ComponentType } from 'preact';
import { useEffect } from 'preact/hooks';
import type { ItemType } from '../content/types';
import type { RendererProps } from './api';
import { Contrast } from './cards/Contrast';
import { FixCard } from './cards/FixCard';
import { FormRecall } from './cards/FormRecall';
import { MeaningPick } from './cards/MeaningPick';
import { MeaningTyped } from './cards/MeaningTyped';
import { Present } from './cards/Present';
import { Build } from './items/Build';
import { Choice } from './items/Choice';
import { Cloze } from './items/Cloze';
import { Decode } from './items/Decode';
import { Dictation } from './items/Dictation';
import { MinimalPair } from './items/MinimalPair';
import { Mystery } from './items/Mystery';
import { Prequestion } from './items/Prequestion';
import { Produce } from './items/Produce';
import { SoundMatch } from './items/SoundMatch';
import { Speak } from './items/Speak';
import { StressTap } from './items/StressTap';
import { StructuredInput } from './items/StructuredInput';

export const ITEM_RENDERERS: Record<ItemType, ComponentType<RendererProps>> = {
  prequestion: Prequestion, choice: Choice, structured_input: StructuredInput, mystery: Mystery, cloze: Cloze, build: Build,
  produce: Produce, speak: Speak, dictation: Dictation, minimal_pair: MinimalPair, stress_tap: StressTap, sound_match: SoundMatch,
  decode: Decode,
};

/** A trial nothing can show (a card whose content is gone): finish it so the loop moves on. */
function Nothing({ api }: RendererProps) {
  useEffect(() => api.finish({ correct: true }), []);
  return null;
}

export function rendererFor(p: RendererProps): ComponentType<RendererProps> {
  const tr = p.api.trial;
  if (tr.item) return ITEM_RENDERERS[tr.item.type];
  switch (tr.kind) {
    case 'present':
      return Present;
    case 'intro_recognition':
      return MeaningPick;
    case 'intro_meaning_audio':
    case 'intro_meaning_text':
      return MeaningTyped;
    case 'intro_form':
      return FormRecall;
    case 'contrast':
      return Contrast;
    case 'card':
      if (tr.direction === 'fix') return FixCard;
      if (tr.direction === 'audio_meaning' || tr.direction === 'text_meaning') return tr.format === 'recognition' ? MeaningPick : MeaningTyped;
      if (tr.direction === 'en_es_typed' || tr.direction === 'image_es' || tr.direction === 'en_es_spoken') return FormRecall;
      return Nothing;
    default:
      return Nothing;
  }
}

export function TrialRenderer(p: RendererProps) {
  const R = rendererFor(p);
  return <R api={p.api} />;
}
