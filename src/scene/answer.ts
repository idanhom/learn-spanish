/**
 * What one answer at a turn of a scene does: the events it writes and where the story goes (S67 and S69, amended by
 * S79). The runner shows the result and writes the events; everything that decides a grade is here, so a test can
 * play a whole scene and count.
 *
 * - A picked line is a choice in the story: a turn, no review.
 * - A phrase that asks for the last line again (S69) moves nothing. The line comes from `lineToRepeat`, which looks
 *   back past narration and new words; with no line since the learner last spoke there is nothing to say again, and
 *   the phrase is still no answer to the turn. A turn that itself hopes for such a phrase keeps its own reply.
 * - A typed answer is recall evidence for its words and a review of their cards (`sceneCards`). A wrong answer misses
 *   only the words that are not in it. A first try that stands whole in the Spanish in sight is logged as copied, with
 *   no word and no card.
 * - A number in digits where a number word is taught (S81) moves nothing and grades nothing: the word is asked for.
 * Pure.
 */
import type { Lexeme } from '../content/types';
import { matchesAny, type MatchOptions } from '../dialogue/match';
import { isNumberWord } from '../dialogue/numbers';
import { GOOD, HARD } from '../scheduler/grades';
import { computeUnlocks } from '../scheduler/unlocks';
import type { AppEvent, EventInput } from '../store/events';
import { gradedBefore, holdsAnswer, missedTargets, sceneCards, triesAt } from './cards';
import { advance, hedgedNumber, hitOf, okFlag, targetsOf } from './engine';
import { COPIED, gradeTyped, type Help } from './hint';
import { DIGITS_INTENT, REPAIR_INTENT, turnEvent } from './log';
import { asksForRepair, lineToRepeat, repairOf } from './repair';
import type { AskBeat, LineBeat, NoteBeat, PlayScene, SceneState } from './types';

/** The Spanish a word can be written as: its text, then its forms. */
export function formsOfLexeme(lx: Lexeme | undefined): string[] {
  return lx ? [lx.es, ...(lx.forms ?? []).map((f) => (typeof f === 'string' ? f : f.f))] : [];
}

export interface TypedAnswerInput {
  scene: PlayScene;
  unit: string;
  state: SceneState;
  beat: AskBeat | NoteBeat;
  text: string;
  /** A line tapped from the options, not typed */
  picked: boolean;
  help: Help;
  ms: number;
  /** The log before this answer */
  log: readonly AppEvent[];
  /** The scheduling day of the answer */
  today: string;
  /** The course's cards */
  cat: { has(id: string): boolean };
  match: MatchOptions;
  /** `formsOfLexeme` of a lexicon id */
  formsOf: (id: string) => readonly string[];
  /** The Spanish that can be read above the field: the last line once its text shows, or the line said again */
  sight: string | undefined;
}

export type TypedOutcome =
  /** The learner asked for the last line again; `line` is absent when nobody has spoken since their own last turn */
  | { kind: 'repair'; line: LineBeat | undefined; slower: boolean; events: EventInput[] }
  /** A number was written in digits where its word is asked for (S81): nothing moves and nothing is graded */
  | { kind: 'spell'; events: EventInput[] }
  | { kind: 'answer'; next: SceneState; events: EventInput[] };

export function typedAnswer(a: TypedAnswerInput): TypedOutcome {
  const { scene, beat: b, text, log } = a;
  const move = { type: b.kind === 'note' ? 'wrote' as const : 'said' as const, text };
  const next = advance(scene, a.state, move, a.match);
  if (a.picked) return { kind: 'answer', next, events: [turnEvent(scene, b.id, move, true)] };

  // S81: a number in digits where a number word is what the turn teaches. Right or wrong, the word is asked for.
  if (/\d/.test(text)) {
    const taught = [...b.targets, ...(b.kind === 'ask' ? b.expect.flatMap((e) => e.targets ?? []) : [])];
    if (taught.some((id) => a.formsOf(id).some(isNumberWord))) return { kind: 'spell', events: [turnEvent(scene, b.id, move, false, DIGITS_INTENT)] };
  }

  const copied = a.sight !== undefined && holdsAnswer(a.sight, text);
  const textOf = (id: string) => a.formsOf(id)[0];
  const rep = repairOf(text, textOf);
  if (rep) {
    const own = b.kind === 'note'
      ? matchesAny(b.answers, text, a.match) !== null
      : asksForRepair(b.expect.flatMap((e) => e.patterns.filter((p) => matchesAny([p], text, a.match))), textOf);
    if (!own) {
      const unlocks = computeUnlocks(log);
      // Only what the course has taught counts as recalled; a phrase the learner brought along just works.
      const used = rep.used.filter((id) => unlocks.items.get(id)?.introDay !== undefined);
      const events: EventInput[] = [turnEvent(scene, b.id, move, false, REPAIR_INTENT)];
      if (used.length) {
        events.push({
          type: 'review', item: `${scene.id}#repair`, unit: a.unit, attempts: 1, ms: Math.round(a.ms), format: 'recall', skill: 'writing', answer: text,
          rate: 1, captions: true, context: 'lesson',
          ...(copied
            ? { targets: [], cards: [], rating: HARD, hinted: true, check: COPIED }
            : {
              targets: used, rating: GOOD, hinted: false, check: 'correct',
              cards: sceneCards(used, { cat: a.cat, unlocks, graded: gradedBefore(scene.id, log, a.today), rating: GOOD, byEar: false }),
            }),
        });
      }
      return { kind: 'repair', line: lineToRepeat(scene, a.state), slower: rep.slower, events };
    }
  }

  const events: EventInput[] = [turnEvent(scene, b.id, move, false)];
  const targets = targetsOf(b, text, a.match);
  if (targets.length) {
    // An answer that set a choice or asked one of several questions was taken: the beat is new when the story returns to it.
    const moved = (t: string): boolean => b.kind === 'ask' && Boolean(hitOf(b, t, a.match)?.flag);
    const retry = triesAt(scene.id, b.id, log, moved) > 0;
    const right = b.kind === 'note' ? next.flags.includes(okFlag(b.field)) : next.at !== b.unclear;
    const grade = gradeTyped(right, a.help, { retry, copied });
    // S84: a number written beside another number was not known, although it stands in the answer. A miss still counts.
    const hedged = !right && (b.kind === 'note' ? [b.answers] : b.expect.map((e) => e.patterns))
      .some((own) => matchesAny(own, text, a.match) !== null && hedgedNumber(own, text));
    const missed = (): string[] => {
      const out = missedTargets(targets, text, a.formsOf);
      return hedged ? targets.filter((id) => out.includes(id) || a.formsOf(id).some(isNumberWord)) : out;
    };
    const words = grade.check === COPIED ? [] : right ? targets : missed();
    events.push({
      type: 'review', item: `${scene.id}#${b.id}`, unit: a.unit, targets: words, ...grade, ms: Math.round(a.ms), format: 'recall',
      skill: b.kind === 'note' ? 'listening' : 'writing', answer: text, rate: 1, captions: true, context: 'lesson',
      cards: sceneCards(words, {
        cat: a.cat, unlocks: computeUnlocks(log), graded: gradedBefore(scene.id, log, a.today), rating: grade.rating, byEar: b.kind === 'note', retry,
      }),
    });
  }
  return { kind: 'answer', next, events };
}
