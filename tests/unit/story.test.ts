import { beforeAll, describe, expect, test } from 'vitest';
import { content } from '../../src/content';
import type { LexiconIndex } from '../../src/content/lexicon';
import type { Unit } from '../../src/content/types';
import { allLines, latestBranch, playedLines, playedOnce, resolution, resolvedItems, storyParts, unlockedEpisodes } from '../../src/story/plan';
import type { AppEvent } from '../../src/store/events';
import { stamp } from './helpers/logs';
import { T0 } from './helpers/planner';

let units: Map<string, Unit>;
let index: LexiconIndex;
let u1: Unit;
beforeAll(async () => {
  units = await content.loadAll();
  index = await content.lexicon();
  u1 = units.get('L0-U01') as Unit;
});

const kinds = (parts: ReturnType<typeof storyParts>) => parts.map((p) => (p.kind === 'scene' ? p.scene.id : p.kind));

describe('story player order (mechanics "Story player")', () => {
  test('an episode step: prediction first, the branch after its scene, then resolution, questions, open question', () => {
    expect(kinds(storyParts(u1.episode, 'episode'))).toEqual(['prediction', 's1', 's2', 's3', 's4', 'branch', 'resolution', 'questions', 'open']);
    const branch = storyParts(u1.episode, 'episode').find((p) => p.kind === 'branch');
    expect(branch).toEqual({ kind: 'branch', ask: true });
  });

  test('a re-encounter replays the scenes with no prediction and no questions; the branch replays the latest choice', () => {
    expect(kinds(storyParts(u1.episode, 'reencounter', { chosen: 2 }))).toEqual(['s1', 's2', 's3', 's4', 'branch']);
    expect(storyParts(u1.episode, 'reencounter', { chosen: 2 }).at(-1)).toEqual({ kind: 'branch', ask: false });
    expect(storyParts(u1.episode, 'route').at(-1)).toEqual({ kind: 'branch', ask: true });
  });

  test('a replay activity plays only its listed scenes, in episode order; listening plays one scene', () => {
    expect(kinds(storyParts(u1.episode, 'replay', { scenes: ['s3', 's1'] }))).toEqual(['s1', 's3']);
    expect(kinds(storyParts(u1.episode, 'listening', { scenes: ['s2'] }))).toEqual(['s2']);
  });

  test('every real episode orders its parts with exactly one branch when it has one', () => {
    for (const u of units.values()) {
      const parts = storyParts(u.episode, 'episode');
      expect(parts[0]?.kind, u.id).toBe('prediction');
      expect(parts.filter((p) => p.kind === 'branch').length, u.id).toBe(u.episode.branch ? 1 : 0);
      expect(parts.filter((p) => p.kind === 'scene').length, u.id).toBe(u.episode.scenes.length);
      expect(parts.at(-1)?.kind, u.id).toBe('open');
    }
  });
});

describe('story state and exposure', () => {
  test('latest branch choice wins; prediction resolution names the guess and the answer', () => {
    const evs: AppEvent[] = [
      stamp({ type: 'branch', episode: 'ep.L0-U01', option: 0, register: 'usted' }, T0),
      stamp({ type: 'branch', episode: 'ep.L0-U02', option: 1 }, T0 + 1),
      stamp({ type: 'branch', episode: 'ep.L0-U01', option: 2 }, T0 + 2),
    ];
    expect(latestBranch(evs, 'ep.L0-U01')).toBe(2);
    expect(latestBranch(evs, 'ep.L0-U03')).toBeUndefined();
    expect(resolution(u1.episode, 0)).toEqual({ guess: 'Señora Guadalupe', answer: 'Doña Lupe', correct: false });
    expect(resolution(u1.episode, 1).correct).toBe(true);
  });

  test('the episode exposure lists the taught items its lines resolve to, never names', () => {
    const items = resolvedItems(playedLines(u1.episode, 0), u1, index);
    expect(items).toContain('lx.cuarto');
    expect(items).toContain('ch.buenas-noches');
    expect(items).toContain('lx.señor');
    expect(items.every((i) => /^(lx|ch)\./.test(i))).toBe(true);
    expect(playedLines(u1.episode, undefined).length).toBe(u1.episode.scenes.flatMap((s) => s.lines).length);
    expect(allLines(u1.episode).length).toBeGreaterThan(playedLines(u1.episode, 2).length);
  });

  test('the Story tab lists episodes once their step is complete; the transcript opens after a full play', () => {
    const all = [...units.values()];
    expect(unlockedEpisodes(all, [])).toEqual([]);
    const step = (activity: string, context: 'unit' | 'replay' | 'placeout', completed = true) =>
      stamp({ type: 'step', unit: 'L0-U01', activity, kind: 'episode', strand: 'input', ms: 1, completed, context }, T0);
    expect(unlockedEpisodes(all, [step('act.L0-U01.ep', 'unit', false)])).toEqual([]);
    expect(unlockedEpisodes(all, [step('act.L0-U01.ep', 'replay')])).toEqual([]);
    expect(unlockedEpisodes(all, [step('act.L0-U01.ep', 'unit')]).map((u) => u.id)).toEqual(['L0-U01']);
    expect(unlockedEpisodes(all, [step('act.L0-U01.ep', 'placeout')]).map((u) => u.id)).toEqual(['L0-U01']);
    expect(playedOnce(u1, [])).toBe(false);
    expect(playedOnce(u1, [step('ep.L0-U01', 'replay')])).toBe(true);
  });
});
