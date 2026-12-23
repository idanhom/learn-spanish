/** What a scene beat asks for (S56), and the new words of a `words` beat as rows of one slip of paper. Pure. */
import type { Unit } from '../content/types';
import { lexemeAudio, lexemeText } from '../exercises/texts';
import type { Beat } from './types';

export interface SlipWord {
  id: string;
  /** With its article, and the feminine of a person pair */
  es: string;
  gloss_en: string;
  /** Clip text */
  audio: string;
  /** The phrase a short chunk is heard in, when that is not the chunk itself: what is heard is on screen (S47) */
  heard_in?: string;
  heard_en?: string;
}

export function slipWords(unit: Unit, ids: readonly string[]): SlipWord[] {
  return ids.flatMap((id) => unit.lexicon.filter((l) => l.id === id)).map((lx) => {
    const w: SlipWord = { id: lx.id, es: lexemeText(lx), gloss_en: lx.gloss_en, audio: lexemeAudio(lx) };
    if (w.audio !== w.es) {
      w.heard_in = w.audio;
      if (lx.audio_en) w.heard_en = lx.audio_en;
    }
    return w;
  });
}

export interface BeatTask {
  kind: 'listen' | 'new' | 'turn';
  /** Key under `scene.task.how` */
  how: string;
}

/** Null for a beat that only tells something, and for an item, which carries the exercise's own task line. */
export function taskOfBeat(b: Beat): BeatTask | null {
  switch (b.kind) {
    case 'line':
      return { kind: 'listen', how: b.by_ear ? 'by_ear' : 'speaks' };
    case 'words':
      return { kind: 'new', how: b.words.length > 1 ? 'words' : 'word' };
    case 'ask':
      return { kind: 'turn', how: b.options ? 'say_pick' : 'say_type' };
    case 'note':
      return { kind: 'turn', how: 'note' };
    case 'place':
      return { kind: 'turn', how: 'place' };
    default:
      return null;
  }
}
