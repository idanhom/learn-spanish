/**
 * Pure helpers for the dialogue UI.
 * - `modelExchange`: a dialogue played as a model exchange (the `pretask` input step, mechanics "Fields added after
 *   the first build"): partner lines as written and, at each learner turn, its `model_es`, following the intent the
 *   model matches. Runs the engine with no events kept.
 * - `runSummary`: what the end screen names (MOT-04): the conditions met, the support used, a spoken answer.
 */
import type { CheckerLexicon } from '../checker/lexicon';
import type { Dialogue, Register } from '../content/types';
import type { Level } from '../store/events';
import { DialogueEngine } from './engine';
import { fillName } from './support';

export interface ModelLine {
  speaker: string;
  es: string;
  en?: string | undefined;
  learner: boolean;
  register?: Register | undefined;
}

const MAX_STEPS = 200;

export function modelExchange(d: Dialogue, name: string | undefined, lexicon?: CheckerLexicon): { lines: ModelLine[]; complete: boolean } {
  const eng = new DialogueEngine(d, { context: 'rehearsal', level: 'scripted', learnerName: name, lexicon });
  const out: ModelLine[] = [];
  const visits = new Map<string, number>();
  for (let i = 0; i < MAX_STEPS && !eng.done; i++) {
    const v = eng.view();
    if (v.kind === 'partner') {
      out.push({ speaker: v.node.speaker ?? d.partner, es: v.es, en: v.node.en, learner: false, register: v.node.register });
      eng.advance();
    } else if (v.kind === 'turn') {
      // An information gap returns to its question turn: each visit takes the next scripted line.
      const k = visits.get(v.node.id) ?? 0;
      visits.set(v.node.id, k + 1);
      const scripted = v.node.support?.scripted ?? [];
      const model = fillName(scripted[k % Math.max(1, scripted.length)] ?? v.node.model_es ?? '', name);
      out.push({ speaker: 'learner', es: model, learner: true, register: v.node.register });
      // A model that matches no intent (never in valid content) ends the exchange there.
      if (eng.submit(model, 'choice').kind !== 'matched') break;
    } else {
      break;
    }
  }
  return { lines: out, complete: eng.done };
}

export interface RunSummary {
  /** Success conditions met, as written (they name what the learner did) */
  done: string[];
  /** Key under `dialogue.` naming the support used */
  levelKey: 'level_free' | 'level_cued' | 'level_scripted';
  spoken: boolean;
  success: boolean;
}

export function runSummary(d: Dialogue, met: readonly string[], lowest: Level, spoken: boolean): RunSummary {
  return {
    done: d.success.filter((s) => met.includes(s.id)).map((s) => s.text_en),
    levelKey: lowest === 'free' ? 'level_free' : lowest === 'cued' ? 'level_cued' : 'level_scripted',
    spoken,
    success: d.success.every((s) => met.includes(s.id)),
  };
}
