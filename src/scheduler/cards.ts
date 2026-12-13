/**
 * Card catalogue (MEM-25, VOC-07, mechanics "Cards from the lexicon"). Card ids are `<id>:<direction>`:
 * lexeme directions, one `gr.<id>:practice` card per grammar point, one `err.<eventId>:fix` per error entry.
 */
import { PRODUCTIVE_CORE_RANK } from '../config';
import type { CardDirection, Lexeme, Unit } from '../content/types';

export const LEXEME_DIRECTIONS: readonly CardDirection[] = ['audio_meaning', 'text_meaning', 'en_es_typed', 'en_es_spoken', 'image_es'];
export const RECOGNITION_DIRECTIONS: readonly CardDirection[] = ['audio_meaning', 'text_meaning'];
export const FORM_DIRECTIONS: readonly CardDirection[] = ['en_es_typed', 'en_es_spoken', 'image_es'];

export type CardKind = 'lexeme' | 'grammar' | 'error';

export interface CardInfo {
  id: string;
  kind: CardKind;
  /** Lexeme id, grammar id or error event id */
  item: string;
  direction: CardDirection | 'practice' | 'fix';
  unit?: string;
  /** Session of the unit that introduces it */
  session?: number;
}

export const cardId = (item: string, direction: CardDirection): string => `${item}:${direction}`;
export const grammarCardId = (grammar: string): string => `${grammar}:practice`;
export const errorCardId = (eventId: string): string => `err.${eventId}:fix`;

/** Split a card id at its last colon. */
export function parseCardId(id: string): { item: string; direction: string; kind: CardKind } {
  const i = id.lastIndexOf(':');
  const item = i < 0 ? id : id.slice(0, i);
  const direction = i < 0 ? '' : id.slice(i + 1);
  if (direction === 'fix' && item.startsWith('err.')) return { item: item.slice(4), direction, kind: 'error' };
  if (direction === 'practice') return { item, direction, kind: 'grammar' };
  return { item, direction, kind: 'lexeme' };
}

/** Productive core: top 1000 lemmas plus chunks tagged `speak` (VOC-07). */
export function isProductiveCore(lx: Lexeme): boolean {
  const rank = lx.freq_rank;
  return (lx.kind === 'chunk' && lx.speak === true) || (typeof rank === 'number' && rank <= PRODUCTIVE_CORE_RANK);
}

/** Recognition only: `use: recognition` or a variant other than es-MX and es-419 (VOC-24, SYL-08). */
export function isRecognitionOnly(lx: Lexeme): boolean {
  return lx.use === 'recognition' || (lx.variant !== undefined && lx.variant !== 'es-MX' && lx.variant !== 'es-419');
}

/** The card directions of a lexeme, in canonical order. */
export function directionsFor(lx: Lexeme): CardDirection[] {
  const dirs = new Set<CardDirection>();
  if (lx.cards) {
    for (const d of lx.cards) dirs.add(d);
  } else {
    dirs.add('audio_meaning');
    dirs.add('text_meaning');
    if (!isRecognitionOnly(lx)) dirs.add('en_es_typed');
    if (lx.image) dirs.add('image_es');
    if (lx.kind === 'chunk' && lx.speak === true) dirs.add('en_es_spoken');
  }
  // VOC-07: every productive-core item reaches form recall, even when `cards` leaves it out.
  if (isProductiveCore(lx) && !isRecognitionOnly(lx)) dirs.add('en_es_typed');
  return LEXEME_DIRECTIONS.filter((d) => dirs.has(d));
}

/** Every lexeme and grammar card the given units define, in course order. Error cards come from the log. */
export function catalogue(units: Iterable<Unit>): Map<string, CardInfo> {
  const out = new Map<string, CardInfo>();
  for (const u of units) {
    for (const lx of u.lexicon) {
      for (const d of directionsFor(lx)) {
        const id = cardId(lx.id, d);
        out.set(id, { id, kind: 'lexeme', item: lx.id, direction: d, unit: u.id, session: lx.session });
      }
    }
    for (const g of u.grammar) {
      const id = grammarCardId(g.id);
      out.set(id, { id, kind: 'grammar', item: g.id, direction: 'practice', unit: u.id, session: g.session });
    }
  }
  return out;
}
