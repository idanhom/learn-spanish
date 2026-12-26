/**
 * What the learner's own log says about the course (S76): the questions a design review cannot answer from the code.
 * How long a scene and each kind of step really take against the authored minutes, how often a hint was asked for in
 * a scene and whether the word came back right later, and how the two tap questions after a grammar note go. All of
 * it is read on the device and shown only there. Pure.
 */
import type { Unit } from '../content/types';
import { COPIED, isCorrect } from '../scheduler/grades';
import { sortEvents, type AppEvent, type Rating } from '../store/events';

export interface Timing {
  id: string;
  title: string;
  /** Finished runs */
  runs: number;
  /** Median real minutes of a finished run */
  minutes: number;
  /** Authored minutes, where the course states them */
  planned?: number;
}

export interface HintUse {
  /** Typed scene answers */
  typed: number;
  /** Of those, with the first letters or the whole answer asked for */
  hinted: number;
  /** Words that had a hint and were asked again on a later day */
  later: number;
  /** Of those, right at the first try without a hint that later time */
  laterRight: number;
}

export interface TapShare {
  grammar: string;
  title: string;
  /** The tap questions after the note, in order: answers and first-try right ones */
  taps: { asked: number; right: number }[];
}

export interface Insight {
  scenes: Timing[];
  steps: Timing[];
  hints: HintUse;
  taps: TapShare[];
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length ? (s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2) : 0;
};
const minutes = (ms: number[]): number => Math.round((median(ms) / 60_000) * 10) / 10;

export function insight(units: readonly Unit[], events: readonly AppEvent[]): Insight {
  const sorted = sortEvents(events);
  const over = new Map<string, Rating>();
  for (const e of sorted) if (e.type === 'override') over.set(e.review, e.rating);
  const ok = (e: Extract<AppEvent, { type: 'review' }>) => e.attempts === 1 && !e.hinted && isCorrect(over.get(e.id) ?? e.rating);

  // Real time of finished steps: scenes by scene, lesson steps by kind.
  const sceneMs = new Map<string, number[]>();
  const kindMs = new Map<string, number[]>();
  const kindPlanned = new Map<string, number[]>();
  const activity = new Map(units.flatMap((u) => u.activities.map((a) => [`${u.id}|${a.id}`, a] as const)));
  for (const e of sorted) {
    if (e.type !== 'step' || !e.completed) continue;
    if (e.kind === 'scene') sceneMs.set(e.activity, [...(sceneMs.get(e.activity) ?? []), e.ms]);
    else if (e.context === 'unit') {
      kindMs.set(e.kind, [...(kindMs.get(e.kind) ?? []), e.ms]);
      const a = activity.get(`${e.unit}|${e.activity}`);
      if (a) kindPlanned.set(e.kind, [...(kindPlanned.get(e.kind) ?? []), a.minutes]);
    }
  }
  const scenes: Timing[] = units.flatMap((u) => (u.play?.scenes ?? []).flatMap((s) => {
    const ms = sceneMs.get(s.id);
    return ms ? [{ id: s.id, title: `${u.title}: ${s.title_en}`, runs: ms.length, minutes: minutes(ms) }] : [];
  }));
  const steps: Timing[] = [...kindMs].map(([kind, ms]) => ({
    id: kind, title: kind, runs: ms.length, minutes: minutes(ms), planned: Math.round(median(kindPlanned.get(kind) ?? []) * 10) / 10,
  })).sort((a, b) => b.runs - a.runs);

  // Hints in scenes, and what the word did the next time it was asked on a later day.
  const hints: HintUse = { typed: 0, hinted: 0, later: 0, laterRight: 0 };
  const helped = new Map<string, string>();
  const settled = new Set<string>();
  for (const e of sorted) {
    if (e.type !== 'review') continue;
    for (const id of e.targets) {
      const day = helped.get(id);
      if (day === undefined || settled.has(id) || e.day <= day) continue;
      settled.add(id);
      hints.later += 1;
      if (ok(e)) hints.laterRight += 1;
    }
    if (!e.item.startsWith('scn.') || !e.item.includes('#') || e.item.endsWith('#repair')) continue;
    hints.typed += 1;
    // A copied answer is logged as one with help (S79), but nobody asked for a hint.
    if (e.hinted && e.check !== COPIED) {
      hints.hinted += 1;
      for (const id of e.targets) if (!helped.has(id)) helped.set(id, e.day);
    }
  }

  // The tap questions that follow a grammar note in a scene (S66), by their place after the note.
  const taps: TapShare[] = [];
  const answers = new Map<string, { asked: number; right: number }>();
  for (const e of sorted) {
    if (e.type !== 'review') continue;
    const a = answers.get(e.item) ?? { asked: 0, right: 0 };
    a.asked += 1;
    if (ok(e)) a.right += 1;
    answers.set(e.item, a);
  }
  for (const u of units) {
    for (const s of u.play?.scenes ?? []) {
      const byId = new Map(s.beats.map((b) => [b.id, b] as const));
      for (const b of s.beats) {
        if (b.kind !== 'grammar') continue;
        const row: TapShare = { grammar: b.grammar, title: u.grammar.find((g) => g.id === b.grammar)?.title_en ?? b.grammar, taps: [] };
        for (let next = byId.get(b.next); next?.kind === 'item'; next = byId.get(next.next)) row.taps.push(answers.get(next.item.id) ?? { asked: 0, right: 0 });
        if (row.taps.some((x) => x.asked > 0)) taps.push(row);
      }
    }
  }
  return { scenes, steps, hints, taps };
}
