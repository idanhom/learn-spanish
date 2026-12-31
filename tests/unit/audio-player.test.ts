/**
 * The shared player ends a play it replaces (live-test report 2026-12-14: one tap on a new word's play button gave
 * two plays). Browsers drop a queued `pause` event when `src` changes, so a replaced play must be ended by the
 * player itself, not by the event. Runs in node with a fake audio element that behaves that way.
 */
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';

class FakeAudio {
  private readonly on = new Map<string, Set<() => void>>();
  private queued: string[] = [];
  private srcValue = '';
  paused = true;
  ended = false;
  duration = 0.5;
  currentTime = 0;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  preservesPitch = true;
  plays = 0;

  get src(): string {
    return this.srcValue;
  }

  /** The media load algorithm: events queued for the old source never fire. */
  set src(v: string) {
    this.srcValue = v;
    this.queued = [];
  }

  canPlayType(): string {
    return 'probably';
  }

  addEventListener(type: string, f: () => void): void {
    if (!this.on.has(type)) this.on.set(type, new Set());
    this.on.get(type)?.add(f);
  }

  removeEventListener(type: string, f: () => void): void {
    this.on.get(type)?.delete(f);
  }

  listeners(type: string): number {
    return this.on.get(type)?.size ?? 0;
  }

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.queued.push('pause');
    queueMicrotask(() => this.flush());
  }

  play(): Promise<void> {
    this.paused = false;
    this.ended = false;
    this.plays += 1;
    return Promise.resolve();
  }

  /** The clip reaches its end. */
  end(): void {
    this.ended = true;
    this.paused = true;
    this.fire('pause');
    this.fire('ended');
  }

  private flush(): void {
    const q = this.queued;
    this.queued = [];
    for (const type of q) this.fire(type);
  }

  private fire(type: string): void {
    for (const f of [...(this.on.get(type) ?? [])]) f();
  }
}

let audio: FakeAudio | null = null;

beforeAll(() => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('Audio', class extends FakeAudio {
    constructor() {
      super();
      audio = this;
    }
  });
  vi.stubGlobal('fetch', async () => ({ ok: true, blob: async () => new Blob(['x']) }));
  let n = 0;
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:test/${++n}`);
});

afterAll(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/**
 * Wait until `ok()` holds (the manifest and the clip load asynchronously). The first wait imports the audio manifest,
 * which takes over a second for 9,700 clips and more than two when the whole suite runs on a busy machine.
 */
async function until(ok: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !ok(); i++) await new Promise((r) => setTimeout(r, 10));
  expect(ok()).toBe(true);
}

const settledSoon = <T,>(p: Promise<T>): Promise<T | 'pending'> =>
  Promise.race([p, new Promise<'pending'>((r) => setTimeout(() => r('pending'), 50))]);

describe('the shared player', () => {
  test('a play replaced by another ends at once as stopped, and drops its listeners', async () => {
    const player = await import('../../src/audio/player');
    player.unlockAudio();
    const first = player.playText('A las cinco. Cinco.');
    const a = audio as FakeAudio;
    await until(() => a.plays === 2 && a.listeners('ended') === 1);

    const second = player.playText('A Sofía le gusta el café.');
    expect(await settledSoon(first)).toBe('stopped');
    await until(() => a.plays === 3);
    expect(a.listeners('ended')).toBe(1);

    a.end();
    expect(await second).toBe('played');
    expect(a.listeners('ended')).toBe(0);
  }, 20_000);

  test('stopAudio ends the play at once', async () => {
    const player = await import('../../src/audio/player');
    const a = audio as FakeAudio;
    const before = a.plays;
    const p = player.playText('A las cinco. Cinco.');
    await until(() => a.plays === before + 1);
    player.stopAudio();
    expect(await settledSoon(p)).toBe('stopped');
  });
});
