/**
 * Your lines (S70): at the end of a scene, up to three lines the learner wrote from memory in this run, to say aloud
 * and compare with the model (SPK-01). Only lines written as the model has them, on the first try and without a hint,
 * so each has a clip in the learner's voice; never a line with the learner's own name or country, which has none. The
 * longest come first, because a whole sentence is worth more breath than *Sí*. Pure.
 */
import { fold, normalize } from '../checker/normalize';
import type { AppEvent } from '../store/events';
import { OWN } from './hint';
import type { PlayScene } from './types';

export const LINES_TO_SAY = 3;

const words = (text: string): string[] => fold(normalize(text)).match(/[\p{L}\p{N}]+/gu) ?? [];

export function linesToSay(scene: PlayScene, events: readonly AppEvent[], max: number = LINES_TO_SAY): { beat: string; es: string }[] {
  let from = 0;
  events.forEach((e, i) => {
    if (e.type === 'step' && e.completed && e.activity === scene.id) from = i + 1;
  });
  const out = new Map<string, { beat: string; es: string; n: number; at: number }>();
  events.slice(from).forEach((e, at) => {
    if (e.type !== 'review' || !e.item.startsWith(`${scene.id}#`) || e.skill !== 'writing' || e.check !== 'correct' || e.attempts !== 1 || e.hinted) return;
    const id = e.item.slice(scene.id.length + 1);
    const b = scene.beats.find((x) => x.id === id);
    if (b?.kind !== 'ask' || b.options) return;
    if (b.model_es.split(/[^\p{L}]+/u).some((w) => OWN.has(w))) return;
    const model = words(b.model_es);
    if (model.length < 2 || words(e.answer ?? '').join(' ') !== model.join(' ')) return;
    if (!out.has(b.model_es)) out.set(b.model_es, { beat: b.id, es: b.model_es, n: model.length, at });
  });
  return [...out.values()].sort((a, b) => b.n - a.n || a.at - b.at).slice(0, max).sort((a, b) => a.at - b.at).map(({ beat, es }) => ({ beat, es }));
}
