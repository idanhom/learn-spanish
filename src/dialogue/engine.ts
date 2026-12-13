/**
 * The scripted dialogue engine (mechanics "Dialogue engine"; SPK-16, SPK-17, SPK-20, SPK-24, SLA-13, ARC-16, GAM-15):
 * a pure state machine over one dialogue that completes every scenario with no model and no network.
 * - Partner lines advance to `next`. Learner turns try `expect` in order; `requires` limits an intent to runs where
 *   every listed success id is set; the first match adds its `sets` and goes to its `next`.
 * - A node's `wrong_register` patterns replay `on_unclear` with a register hint and keep the turn open; not a failure.
 * - No match: mostly English goes to `on_english` when present, else `on_unclear`; the turn is never marked wrong.
 *   The second unclear shows the hint chips; the third shows the recast (`model_es`); taking it follows the intent the
 *   model matches and writes an `error` event (a fix card within 24 hours, APP-21).
 * - A spoken answer (v1: record, hear the model, confirm) follows the model's intent and marks the run spoken.
 * - Stepping down costs nothing; in a check run it makes the run practice (context `rerun`).
 * The engine collects the events to append: `turn` per submission, `error` on a recast, `dialogue` at the end or on
 * leaving, and on success an `exposure` (source `dialogue`) for the targets of every turn reached.
 */
import { UNCLEAR_HINTS_AT, UNCLEAR_RECAST_AT } from '../config';
import { promptFor } from '../checker/prompts';
import type { CheckerLexicon } from '../checker/lexicon';
import type { Dialogue, DialogueNode, Expect } from '../content/types';
import type { DialogueRun, EventInput, Level } from '../store/events';
import { levelRank } from './levels';
import { matchesAny, mostlyEnglish } from './match';
import { cuedChips, fillName, scriptedOptions, type ScriptedOption } from './support';

export interface RunOptions {
  context: DialogueRun['context'];
  level: Level;
  learnerName?: string | undefined;
  lexicon?: CheckerLexicon | undefined;
  /** The dialogue was never run in practice by this learner */
  unseen?: boolean;
  seed?: string;
  /** False in a check run (S13): partner text starts hidden and "Show text" marks the run captioned */
  captions?: boolean;
}

export type View =
  | { kind: 'partner'; node: DialogueNode; es: string; repair: boolean }
  | { kind: 'turn'; node: DialogueNode; level: Level; options: ScriptedOption[]; chips: string[]; hints: boolean; unclear: number }
  | { kind: 'recast'; node: DialogueNode; model: string }
  | { kind: 'end'; completed: boolean; success: boolean; conditions: { id: string; text_en: string; met: boolean }[] };

export type Result =
  | { kind: 'matched'; intent: string; sets: string[]; feedback_en?: string }
  | { kind: 'unclear' | 'english'; hints: boolean; recast: boolean }
  | { kind: 'wrong_register'; register: DialogueNode['register']; model: string; speaker: string };

export class DialogueEngine {
  readonly events: EventInput[] = [];
  private readonly nodes = new Map<string, DialogueNode>();
  private current: string;
  private readonly set = new Set<string>();
  private readonly unclear = new Map<string, number>();
  private readonly attempts = new Map<string, number>();
  private readonly turnLevel = new Map<string, Level>();
  private readonly reached = new Set<string>();
  private lowest: Level;
  private context: DialogueRun['context'];
  private spoken = false;
  private recastOpen = false;
  private lastInput = '';
  private finished = false;
  private captioned = false;

  constructor(readonly dialogue: Dialogue, private readonly o: RunOptions) {
    for (const n of dialogue.nodes) this.nodes.set(n.id, n);
    this.current = dialogue.start;
    this.lowest = o.level;
    this.context = o.context;
    this.enter(dialogue.start);
  }

  get done(): boolean {
    return this.finished;
  }

  get success(): boolean {
    return this.dialogue.success.every((s) => this.set.has(s.id));
  }

  get met(): string[] {
    return this.dialogue.success.map((s) => s.id).filter((id) => this.set.has(id));
  }

  private node(id: string = this.current): DialogueNode {
    const n = this.nodes.get(id);
    if (!n) throw new Error(`${this.dialogue.id}: no node ${id}`);
    return n;
  }

  private enter(id: string | undefined): void {
    if (id === undefined) throw new Error(`${this.dialogue.id}: node ${this.current} has no next`);
    this.current = id;
    const n = this.node();
    if (n.learner) this.reached.add(n.id);
    if (n.end) this.finish(true);
  }

  private level(node: DialogueNode): Level {
    return this.turnLevel.get(node.id) ?? this.o.level;
  }

  view(): View {
    const n = this.node();
    if (this.finished) {
      return { kind: 'end', completed: n.end === true, success: n.end === true && this.success, conditions: this.dialogue.success.map((s) => ({ ...s, met: this.set.has(s.id) })) };
    }
    if (!n.learner) return { kind: 'partner', node: n, es: fillName(n.es ?? '', this.o.learnerName), repair: n.negotiation !== undefined };
    if (this.recastOpen) return { kind: 'recast', node: n, model: this.model(n) };
    const level = this.level(n);
    const count = this.unclear.get(n.id) ?? 0;
    const hints = count >= UNCLEAR_HINTS_AT;
    return {
      kind: 'turn', node: n, level, unclear: count, hints,
      options: level === 'scripted' ? scriptedOptions(this.dialogue, n, { name: this.o.learnerName, seed: this.o.seed ?? '', lexicon: this.o.lexicon }) : [],
      chips: level === 'cued' || hints ? cuedChips(n) : [],
    };
  }

  /** Partner line finished (audio ended or "Continue"). */
  advance(): void {
    const n = this.node();
    if (this.finished || n.learner) throw new Error(`${this.dialogue.id}: advance on ${n.id}`);
    this.enter(n.next);
  }

  private model(n: DialogueNode): string {
    return fillName(n.model_es ?? '', this.o.learnerName);
  }

  private intentFor(text: string, n: DialogueNode): Expect | undefined {
    const opts = { lexicon: this.o.lexicon, name: this.o.learnerName };
    return (n.expect ?? []).find((e) => (e.requires ?? []).every((r) => this.set.has(r)) && matchesAny(e.patterns, text, opts));
  }

  private turnEvent(n: DialogueNode, input: 'choice' | 'typed' | 'spoken_self', intent: string, text?: string): void {
    const attempt = (this.attempts.get(n.id) ?? 0) + 1;
    this.attempts.set(n.id, attempt);
    const e: EventInput = { type: 'turn', dialogue: this.dialogue.id, node: n.id, level: this.level(n), input, intent, attempt };
    if (text !== undefined) e.text = text;
    this.events.push(e);
  }

  private follow(n: DialogueNode, e: Expect): Result {
    for (const s of e.sets ?? []) this.set.add(s);
    this.unclear.delete(n.id);
    this.recastOpen = false;
    this.enter(e.next);
    const r: Result = { kind: 'matched', intent: e.intent, sets: e.sets ?? [] };
    if (e.feedback_en) r.feedback_en = e.feedback_en;
    return r;
  }

  submit(text: string, input: 'choice' | 'typed' = 'typed'): Result {
    const n = this.node();
    if (this.finished || !n.learner || this.recastOpen) throw new Error(`${this.dialogue.id}: submit on ${n.id}`);
    this.lastInput = text;
    const opts = { lexicon: this.o.lexicon, name: this.o.learnerName };
    if (n.wrong_register?.length && matchesAny(n.wrong_register, text, opts)) {
      this.turnEvent(n, input, 'wrong_register', text);
      this.enter(n.on_unclear);
      return { kind: 'wrong_register', register: n.register, model: this.model(n), speaker: this.dialogue.partner };
    }
    const e = this.intentFor(text, n);
    if (e) {
      this.turnEvent(n, input, e.intent, text);
      return this.follow(n, e);
    }
    const english = mostlyEnglish(text, this.o.lexicon);
    this.turnEvent(n, input, english ? 'english' : 'unclear', text);
    const count = (this.unclear.get(n.id) ?? 0) + 1;
    this.unclear.set(n.id, count);
    const recast = count >= UNCLEAR_RECAST_AT;
    if (recast) this.recastOpen = true;
    else this.enter(english && n.on_english ? n.on_english : n.on_unclear);
    return { kind: english ? 'english' : 'unclear', hints: count >= UNCLEAR_HINTS_AT, recast };
  }

  /** The recast intent: the first whose patterns `model_es` matches (with `requires`), else the first open one. */
  private modelIntent(n: DialogueNode): Expect {
    const e = this.intentFor(this.model(n), n) ?? (n.expect ?? []).find((x) => (x.requires ?? []).every((r) => this.set.has(r))) ?? n.expect?.[0];
    if (!e) throw new Error(`${this.dialogue.id}: turn ${n.id} has no intent`);
    return e;
  }

  /** The learner said and tapped the recast after the third unclear (SPK-16: prompt before recast). */
  acceptRecast(): Result {
    const n = this.node();
    if (!this.recastOpen) throw new Error(`${this.dialogue.id}: no recast open on ${n.id}`);
    const model = this.model(n);
    const key = promptFor(this.lastInput, [model], { lexicon: this.o.lexicon }).key;
    const category = key === 'generic' || key === 'hint' ? 'other' : key;
    this.events.push({ type: 'error', category, wrong: this.lastInput, corrected: model, source: 'app', ref: `${this.dialogue.id}#${n.id}` });
    const e = this.modelIntent(n);
    this.turnEvent(n, 'choice', e.intent, model);
    return this.follow(n, e);
  }

  /** A spoken answer: "I said that" follows the model's intent; "something else" keeps the turn open (SPK-23). */
  spokenAnswer(confirmed: boolean): Result | null {
    const n = this.node();
    if (this.finished || !n.learner) throw new Error(`${this.dialogue.id}: spoken answer on ${n.id}`);
    if (!confirmed) return null;
    this.spoken = true;
    const e = this.modelIntent(n);
    this.turnEvent(n, 'spoken_self', e.intent);
    return this.follow(n, e);
  }

  /** "Show hints" or "Show options" for this turn only; in a check run this makes the run practice. */
  stepDown(level: Level): void {
    const n = this.node();
    if (levelRank(level) >= levelRank(this.level(n))) return;
    this.turnLevel.set(n.id, level);
    if (levelRank(level) < levelRank(this.lowest)) this.lowest = level;
    if (this.context === 'check') this.context = 'rerun';
  }

  /** "Show text" in a run with captions off (a check run, S13): the run is recorded as captioned. */
  showText(): void {
    this.captioned = true;
  }

  get lowestLevel(): Level {
    return this.lowest;
  }

  get runContext(): DialogueRun['context'] {
    return this.context;
  }

  /** Leaving mid-run writes the run as incomplete. */
  leave(): void {
    if (!this.finished) this.finish(false);
  }

  private finish(completed: boolean): void {
    this.finished = true;
    const run: EventInput = {
      type: 'dialogue', dialogue: this.dialogue.id, context: this.context, startLevel: this.o.level, lowestLevel: this.lowest,
      met: this.met, completed, unseen: this.o.unseen ?? false, spoken: this.spoken,
    };
    if (this.o.captions === false && run.type === 'dialogue') run.captions = this.captioned;
    this.events.push(run);
    if (completed && this.success) {
      const items = [...new Set([...this.reached].flatMap((id) => this.node(id).targets ?? []))];
      if (items.length) this.events.push({ type: 'exposure', items, source: 'dialogue', ref: this.dialogue.id });
    }
  }
}
