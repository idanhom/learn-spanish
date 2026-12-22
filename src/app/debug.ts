/**
 * The `?debug=1` hook for verify-browser (app-architecture "Build, test and deploy"): `window.__ls` with `state()`,
 * `answer()` (the expected answer of the trial on screen), `advanceClock(ms)` and `digest()` (a hash of the log,
 * unchanged by a reload or an export and merge). Installed only when the query asks for it.
 */
import { sha256Hex } from '../backup/payload';
import { activeTrial } from '../exercises/active';
import { expectedAnswer } from '../exercises/expected';
import { loadManifest } from '../audio/load';
import { audioStatus, chooseClip, clipUrl, playedClip } from '../audio/manifest';
import { playedClips, unlockAudio } from '../audio/player';
import { plan } from '../planner/plan';
import { unitDoneEvents } from '../planner/progress';
import { reencounterDoneEvents } from '../planner/reencounter';
import { itemTrial } from '../planner/trials';
import { introTrial } from '../planner/intro';
import { activeTurn } from '../screens/dialogue/active';
import { go, route } from './router';
import { currentRun, startSession } from './session';
import { append, clock, events, lexicon, store, unitById, units } from './state';
import { checkForUpdate, updateReady } from './sw-client';

declare global {
  interface Window {
    __ls?: Record<string, (...args: never[]) => unknown>;
  }
}

export async function logDigest(): Promise<string> {
  const rows = [...events.value].map((e) => `${e.id}|${e.type}|${e.ts}`).sort().join('\n');
  return sha256Hex(new TextEncoder().encode(rows));
}

export function installDebugHook(): void {
  if (!new URLSearchParams(location.search).has('debug')) return;
  window.__ls = {
    /** The build this page runs (verify-browser's update flow compares the salt of build N and N+1). */
    build: () => ({ version: __APP_VERSION__, salt: __BUILD_SALT__ }),
    /** Service worker state: whether a worker controls the page, and whether an update waits. */
    sw: () => ({ controlled: Boolean(navigator.serviceWorker?.controller), updateReady: updateReady.value }),
    checkUpdate: () => checkForUpdate(),
    state: () => {
      const run = currentRun.value;
      const tr = activeTrial.value;
      return {
        route: route.value.name, events: events.value.length,
        session: run ? { size: run.session.size, index: run.index.value, step: run.step?.type, steps: run.session.steps.length } : null,
        trial: tr ? { key: tr.key, kind: tr.kind, type: tr.item?.type, direction: tr.direction } : null,
      };
    },
    answer: () => {
      const tr = activeTrial.value;
      return tr ? expectedAnswer(tr, lexicon.value?.lexeme(tr.family), currentRun.value?.seed) : null;
    },
    /**
     * Debug only: the step types a standard session started now would hold, in order, with the kind of each
     * re-encounter and delayed check (verify-browser checks the S36 order and caps). Plans only; writes nothing.
     */
    planSteps: () => {
      const us = units.value;
      if (!us) return null;
      const s = plan({ now: clock.now(), events: events.value, units: us, size: 'standard' });
      return s.steps.map((x) => (x.type === 'reencounter' ? `reencounter:${x.re.kind}` : x.type === 'probe' ? `probe:${x.probe.kind}` : x.type));
    },
    advanceClock: (ms: number) => {
      clock.advance(ms);
      return clock.now();
    },
    digest: () => logDigest(),
    /** Debug only: whether the log holds a finished run of this activity or playable scene. */
    finished: (unit: string, activity: string) => events.value.some((e) => e.type === 'step' && e.completed && e.unit === unit && e.activity === activity),
    /** The dialogue turn on screen: its model and its scripted options (verify-browser drives dialogues with it). */
    turn: () => activeTurn.value,
    /** Debug only: the last clips that played, each with its voice and the speaker's voice that was asked for. */
    clips: () => playedClips(),
    /** Debug only: the clip the player would choose for a text (and a speaker's voice), with its voice and URL. */
    audio: async (text: string, voice?: string) => {
      const m = await loadManifest();
      if (!m) return null;
      const key = chooseClip(m, text, voice ? { voice } : {});
      if (!key) return { text, status: audioStatus(m, text) };
      return { ...playedClip(m, text, key, voice), status: audioStatus(m, text), url: clipUrl(key, import.meta.env.BASE_URL) };
    },
    /** Debug only: mark sessions of a unit complete (step events), to reach a later session in a browser run. */
    completeSessions: async (unitId: string, sessions: number[]) => {
      const unit = unitById(unitId);
      if (!unit || !store.value) return 0; // nothing is written before the store is open, so say so
      const evs = unitDoneEvents(unit, { sessions, check: false });
      for (const e of evs) await append(e);
      return evs.length;
    },
    /**
     * Debug only: mark whole units done, their sessions and their unit checks, to start a browser run at a later
     * unit (with a check left open, every session would hold that check instead of the next lesson).
     */
    completeUnits: async (unitIds: string[]) => {
      let n = 0;
      for (const id of unitIds) {
        const unit = unitById(id);
        if (!unit) continue;
        for (const e of unitDoneEvents(unit)) await append(e);
        n += 1;
      }
      return n;
    },
    /**
     * Debug only: one re-encounter of everything these units hold. Called 21 days or more (on the debug clock)
     * after `completeUnits`, it closes their last window, so the next sessions do not open with old replays.
     */
    completeReencounters: async (unitIds: string[]) => {
      let n = 0;
      for (const id of unitIds) {
        const unit = unitById(id);
        if (!unit) continue;
        for (const e of reencounterDoneEvents(unit)) {
          await append(e);
          n += 1;
        }
      }
      return n;
    },
    /** Debug only: a words step with the new-word card and the typed form of these lexemes, in order. */
    wordCards: async (unitId: string, ids: string[]) => {
      const unit = unitById(unitId);
      if (!unit) return 0;
      unlockAudio();
      const run = await startSession('extra', []);
      if (!run) return 0;
      const trials = ids.flatMap((id) => unit.lexicon.filter((l) => l.id === id)).flatMap((lx) => [introTrial(lx, 'present', unit.id), introTrial(lx, 'intro_form', unit.id)]);
      run.session.steps = [{ type: 'review', trials }, { type: 'close', lastOfUnit: false }];
      go('#/session');
      return trials.length;
    },
    /**
     * Debug only: one practice step with one item of each type of a unit (renderer checks), or with the items
     * named in `ids`, in that order.
     */
    practice: async (unitId: string, ids?: string[]) => {
      const unit = unitById(unitId);
      if (!unit) return false;
      const items = [...unit.activities.flatMap((a) => a.items ?? []), ...unit.episode.questions];
      const firsts = ids
        ? ids.flatMap((id) => items.filter((i) => i.id === id))
        : [...new Map(items.map((i) => [i.type, i] as const)).values()];
      unlockAudio();
      const run = await startSession('extra', []);
      if (!run) return false;
      const trials = firsts.map((item) => itemTrial(item, { unit: unit.id, cat: run.ctx.cat, unlocks: run.ctx.unlocks, context: 'extra' }));
      run.session.steps = [{ type: 'review', trials }, { type: 'close', lastOfUnit: false }];
      go('#/session');
      return firsts.map((i) => i.type);
    },
  };
}
