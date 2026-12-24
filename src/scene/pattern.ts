/**
 * The Grammar row of a scene line (S62): which line offers one, and what its card holds. A pattern is a small contrast
 * (es and soy) with rows quoted from lines the course already voices. Until the note that teaches it was met, the card
 * is short: the rows and one plain sentence. After it, the card shows the rule of the note, with the note behind it.
 * What was met is read from the place in the course, so a scene looks the same each time it is played. Pure.
 */
import type { Grammar, Pattern, Unit } from '../content/types';
import type { AppEvent } from '../store/events';
import type { LineBeat, PlayScene, SceneState } from './types';

/** The pattern a line offers: at most once in a scene, and never where the text is hidden to be caught by ear. */
export function rowOf(line: LineBeat, scene: PlayScene, s: SceneState, all: readonly Pattern[]): Pattern | undefined {
  const id = line.by_ear ? undefined : line.pattern?.id;
  if (id === undefined) return undefined;
  const before = scene.beats.some((b) => b.kind === 'line' && b.id !== line.id && b.pattern?.id === id && s.path.includes(b.id));
  return before ? undefined : all.find((p) => p.id === id);
}

export interface PatternCard {
  pattern: Pattern;
  /** The note that teaches it, once it was met */
  note: Grammar | null;
  /** Where it will be taught: further on in this unit, or in the unit of that title */
  later: { in: 'here' } | { in: 'unit'; title: string } | null;
}

export function patternCard(pattern: Pattern, unit: Unit, scene: PlayScene, s: SceneState, units: readonly Unit[]): PatternCard {
  const at = (id: string) => units.findIndex((u) => u.id === id);
  const home = units[at(pattern.taught?.unit ?? '')];
  const note = home?.grammar.find((g) => g.id === pattern.taught?.grammar);
  if (!home || !note) return { pattern, note: null, later: null };
  if (home.id !== unit.id) {
    return at(home.id) < at(unit.id) ? { pattern, note, later: null } : { pattern, note: null, later: { in: 'unit', title: home.title } };
  }
  const passed = note.session < scene.session || scene.beats.some((b) => b.kind === 'grammar' && b.grammar === note.id && s.path.includes(b.id));
  return passed ? { pattern, note, later: null } : { pattern, note: null, later: { in: 'here' } };
}

/** The learner has opened the card of this pattern, or any card at all. */
export const opened = (events: readonly AppEvent[], pattern?: string): boolean =>
  events.some((e) => e.type === 'exposure' && e.source === 'grammar' && (pattern === undefined || e.ref === pattern));
