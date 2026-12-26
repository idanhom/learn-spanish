/**
 * Repair phrases work in a scene (S69): when a typed answer is not what the beat hoped for but is a phrase the course
 * has taught for exactly this moment (*Más despacio, por favor*, *¿Puede repetir?*, *No entiendo*), the last line is
 * said again, more slowly when that was asked, and the phrase counts as used from memory (SLA-13, SPK-24). A beat that
 * itself hopes for such a phrase keeps its own reply; a beat that only accepts *no* does not take *No entiendo* for it.
 * The phrase works whether or not the course has taught it yet, as it would with a person. Pure.
 */
import { fold, normalize } from '../checker/normalize';
import { beatOf } from './engine';
import type { LineBeat, PlayScene, SceneState } from './types';

/** The lexicon ids of the repair phrases; `slower`: the line is said again at a lower speed. */
export const REPAIR: readonly { id: string; slower?: true }[] = [
  { id: 'ch.mas-despacio', slower: true },
  { id: 'ch.puedes-hablar-mas-despacio', slower: true },
  { id: 'lx.despacio', slower: true },
  { id: 'ch.puede-repetir' },
  { id: 'ch.no-entiendo' },
  { id: 'ch.perdon' },
  { id: 'ch.como' },
];

const words = (text: string): string[] => fold(normalize(text)).match(/[\p{L}\p{N}]+/gu) ?? [];
const POR_FAVOR = ['por', 'favor'];
const endsWith = (a: readonly string[], b: readonly string[]) => a.length >= b.length && b.every((w, i) => a[a.length - b.length + i] === w);

export interface Repair {
  /** The phrases used, in the order said */
  used: string[];
  slower: boolean;
}

/**
 * The repair the text asks for, or null when it holds anything else. `textOf`: the Spanish of a lexicon id.
 * Several phrases in a row are one repair ("No entiendo. Más despacio, por favor.").
 */
export function repairOf(text: string, textOf: (id: string) => string | undefined): Repair | null {
  const forms: { id: string; slower: boolean; w: string[] }[] = [];
  for (const r of REPAIR) {
    const es = textOf(r.id);
    if (!es) continue;
    const w = words(es);
    const bare = endsWith(w, POR_FAVOR) ? w.slice(0, -2) : w;
    forms.push({ id: r.id, slower: r.slower === true, w: bare }, { id: r.id, slower: r.slower === true, w: [...bare, ...POR_FAVOR] });
  }
  forms.sort((a, b) => b.w.length - a.w.length);
  const input = words(text);
  if (!input.length) return null;
  const used: string[] = [];
  let slower = false;
  for (let i = 0; i < input.length;) {
    const hit = forms.find((f) => f.w.every((w, k) => input[i + k] === w));
    if (!hit) return null;
    used.push(hit.id);
    slower ||= hit.slower;
    i += hit.w.length;
  }
  return { used: [...new Set(used)], slower };
}

/** The beat itself hopes for a repair phrase here: one of the patterns the text matched is such a phrase, so the beat's own reply comes. */
export const asksForRepair = (matched: readonly string[], textOf: (id: string) => string | undefined): boolean =>
  matched.some((p) => repairOf(p, textOf) !== null);

/**
 * The line a repair phrase asks for: the last one said since the learner last spoke. Narration, new words, a grammar
 * note, a tap question, a detail written down and a walk on the map do not stand in the way (S79): two details are
 * often taken from one line, and the second needs it as much as the first. A line of the learner's own does, because
 * nobody has spoken since, and so does the start of the scene.
 */
export function lineToRepeat(scene: PlayScene, s: SceneState): LineBeat | undefined {
  for (let i = s.path.length - 1; i >= 0; i--) {
    const b = beatOf(scene, s.path[i] as string);
    if (b.kind === 'line') return b;
    if (b.kind === 'ask') return undefined;
  }
  return undefined;
}
