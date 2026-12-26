/**
 * What a typed answer in a scene does for the reviews of its words (S67, amended by S79). A word gets one grade in a
 * run of the scene and in a day: on the typed card once it is open, else on the meaning card that is read, else on
 * the one that is heard (a detail written down by ear starts with the heard one). Later right answers with the word
 * grade nothing, and neither does a scene played again on the day, or a word the review step has just graded. A miss
 * still counts, once, on the card the word was graded on. A wrong answer misses only the words that are not in it. A
 * second try at a beat grades no card, because the reply to the first try stands above it. Grammar points keep their
 * own card, which the scene's tap questions grade. Pure.
 */
import { fold, normalize } from '../checker/normalize';
import type { CardDirection } from '../content/types';
import { cardId, parseCardId } from '../scheduler/cards';
import { AGAIN } from '../scheduler/grades';
import type { UnlockState } from '../scheduler/unlocks';
import type { AppEvent, Rating } from '../store/events';

/** The events of the scene's open run: everything since its last finished step. */
function openRun(scene: string, events: readonly AppEvent[]): AppEvent[] {
  let from = 0;
  events.forEach((e, i) => {
    if (e.type === 'step' && e.completed && e.activity === scene) from = i + 1;
  });
  return events.slice(from);
}

/** The cards this scene's typed answers have graded in its open run, each with the lowest rating it got. */
export function gradedInRun(scene: string, events: readonly AppEvent[]): Map<string, Rating> {
  const out = new Map<string, Rating>();
  for (const e of openRun(scene, events)) {
    if (e.type !== 'review' || !e.item.startsWith(`${scene}#`)) continue;
    for (const c of e.cards) out.set(c, Math.min(out.get(c) ?? e.rating, e.rating) as Rating);
  }
  return out;
}

/**
 * What stands against a new grade (S79): the cards this scene graded in its open run, and every card graded on
 * `today` by anything (the review step, another scene, an earlier run of this one), each with the lowest rating it got.
 */
export function gradedBefore(scene: string, events: readonly AppEvent[], today: string): Map<string, Rating> {
  const out = gradedInRun(scene, events);
  for (const e of events) {
    if (e.type !== 'review' || e.day !== today) continue;
    for (const c of e.cards) out.set(c, Math.min(out.get(c) ?? e.rating, e.rating) as Rating);
  }
  return out;
}

/**
 * How often the learner has already tried at this beat in the open run; asking for the line again (S69) is no try.
 * `moved`: the answer was taken and led the story on (it made a choice or asked one of several questions). When the
 * story comes round to the beat again, the next answer is a first try.
 */
export function triesAt(scene: string, beat: string, events: readonly AppEvent[], moved: (text: string) => boolean = () => false): number {
  let n = 0;
  for (const e of openRun(scene, events)) {
    if (e.type !== 'turn' || e.dialogue !== scene || e.node !== beat || e.input !== 'typed' || e.intent === 'repair' || e.intent === 'digits') continue;
    n = moved(e.text ?? '') ? 0 : n + 1;
  }
  return n;
}

const words = (text: string): string => (fold(normalize(text)).match(/[\p{L}\p{N}]+/gu) ?? []).join(' ');

/** True when the line in sight holds the whole answer, so typing it is copying (MEM-06). */
export function holdsAnswer(line: string, answer: string): boolean {
  const a = words(answer);
  return a.length > 0 && ` ${words(line)} `.includes(` ${a} `);
}

/**
 * The words a wrong answer missed: those of `targets` that do not stand in the text in any of their forms. The words
 * the learner did write are no miss, whatever else went wrong with the line (S79), and *senor* is *señor* written
 * without its ñ (S78).
 */
export function missedTargets(targets: readonly string[], text: string, formsOf: (id: string) => readonly string[]): string[] {
  const plain = (s: string) => words(s).replace(/ñ/g, 'n');
  const typed = ` ${plain(text)} `;
  return targets.filter((id) => !formsOf(id).some((f) => plain(f).length > 0 && typed.includes(` ${plain(f)} `)));
}

/** The word a card belongs to; an error card belongs to none. */
function wordOf(card: string): string {
  const p = parseCardId(card);
  return p.kind === 'error' ? '' : p.item;
}

export interface SceneCardsInput {
  /** The course's cards */
  cat: { has(id: string): boolean };
  unlocks: UnlockState;
  /** The cards already graded in this run and on this day, from `gradedBefore` */
  graded: ReadonlyMap<string, Rating>;
  rating: Rating;
  /** A detail taken down by ear */
  byEar: boolean;
  /** A second try at the beat, after the reply to the first: the first try was the retrieval */
  retry?: boolean;
}

export function sceneCards(targets: readonly string[], o: SceneCardsInput): string[] {
  const out: string[] = [];
  if (o.retry) return out;
  const order: CardDirection[] = o.byEar ? ['en_es_typed', 'audio_meaning', 'text_meaning'] : ['en_es_typed', 'text_meaning', 'audio_meaning'];
  for (const target of new Set(targets)) {
    if (parseCardId(`${target}:x`).item !== target || target.startsWith('gr.')) continue;
    const open = order.map((d) => cardId(target, d)).filter((id) => o.cat.has(id) && o.unlocks.isUnlocked(id));
    if (!open.length) continue;
    // Any card of the word stands against a new grade, also one a scene never grades itself (spoken, picture).
    const before = [...o.graded].filter(([id]) => wordOf(id) === target);
    if (!before.length) out.push(open[0] as string);
    else if (o.rating === AGAIN && !before.some(([, r]) => r === AGAIN)) out.push(open.find((id) => o.graded.has(id)) ?? (open[0] as string));
  }
  return out;
}
