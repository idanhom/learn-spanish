import { describe, expect, test } from 'vitest';
import { MODEL_RMS_DBFS, RECORD_GAIN_MAX_DB } from '../../src/config';
import { LevelMeter, dbToGain, dbfs, matchGainDb, pickMime, rmsOf } from '../../src/recorder/levels';
import { deletesOn, expiredIds, isExpired, pinReason, taskType, thenAndNow, type RecordingMeta } from '../../src/recorder/retention';

const DAY = 86_400_000;
const T = Date.UTC(2026, 11, 1, 12);

function sine(amp: number, n: number, rate = 16_000): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = amp * Math.sin((2 * Math.PI * 220 * i) / rate);
  return out;
}

describe('loudness matching (SPE-17)', () => {
  test('a quiet take is brought to the model level, within 3 dB', () => {
    const meter = new LevelMeter(16_000);
    // 1 s of silence around 1 s of quiet speech: only the voiced blocks set the level.
    for (let b = 0; b < 125; b++) meter.add(0, 128);
    const voice = sine(0.02, 128);
    for (let b = 0; b < 125; b++) {
      const r = rmsOf(voice);
      meter.add(r.sumSq, r.n);
    }
    for (let b = 0; b < 125; b++) meter.add(0, 128);
    const s = meter.summary();
    expect(s.voicedMs).toBe(1000);
    expect(s.totalMs).toBe(3000);
    expect(s.voicedDb).toBeCloseTo(dbfs(0.02 / Math.SQRT2), 1);
    expect(s.rmsDb).toBeLessThan(s.voicedDb);
    const gain = matchGainDb(s.voicedDb);
    expect(Math.abs(s.voicedDb + gain - MODEL_RMS_DBFS)).toBeLessThanOrEqual(3);
    // Applying the gain to the samples lands within 3 dB of the model's RMS.
    const after = rmsOf(voice.map((x) => x * dbToGain(gain)));
    expect(Math.abs(dbfs(Math.sqrt(after.sumSq / after.n)) - MODEL_RMS_DBFS)).toBeLessThanOrEqual(3);
  });

  test('a loud take is turned down; silence and a near-silent take are not blown up', () => {
    expect(matchGainDb(-6)).toBe(-14);
    expect(matchGainDb(-80)).toBe(RECORD_GAIN_MAX_DB);
    expect(matchGainDb(dbfs(0))).toBe(0);
    expect(new LevelMeter(16_000).summary().voicedMs).toBe(0);
  });

  test('the playback copy prefers webm/opus, then mp4', () => {
    expect(pickMime(() => true)).toBe('audio/webm;codecs=opus');
    expect(pickMime((t) => t === 'audio/mp4')).toBe('audio/mp4');
    expect(pickMime(() => false)).toBeNull();
  });
});

describe('retention and pinning (SPE-17)', () => {
  const rec = (id: string, created: number, pinned = false, task = 'repeat'): RecordingMeta => ({ id, created, pinned, task });

  test('deleted 30 days after creation unless pinned', () => {
    const recs = [rec('a', T - 31 * DAY), rec('b', T - 29 * DAY), rec('c', T - 90 * DAY, true), rec('d', T - 30 * DAY)];
    expect(expiredIds(recs, T)).toEqual(['a', 'd']);
    expect(isExpired(rec('e', T), T + 30 * DAY - 1)).toBe(false);
    expect(deletesOn(rec('f', T))).toBe(T + 30 * DAY);
    expect(deletesOn(rec('g', T, true))).toBeNull();
  });

  test('speak.baseline recordings are pinned; so is the first recording of each task type', () => {
    expect(pinReason({ baseline: true }, 'repeat', [rec('x', T)])).toBe('baseline');
    expect(pinReason({}, 'repeat', [])).toBe('first');
    expect(pinReason({}, 'repeat', [rec('x', T)])).toBeNull();
    expect(pinReason({}, 'situation', [rec('x', T)])).toBe('first');
    expect(pinReason(null, 'kit', [rec('x', T)])).toBe('first');
  });

  test('task types and then-and-now pairs', () => {
    expect(taskType({ prompt_kind: 'repeat', pseudo: true })).toBe('pseudo');
    expect(taskType({ prompt_kind: 'situation' })).toBe('situation');
    expect(taskType(null)).toBe('kit');
    const pairs = thenAndNow([rec('new', T + DAY), rec('old', T, true), rec('solo', T, true, 'kit')]);
    expect(pairs).toEqual([
      { task: 'repeat', first: rec('old', T, true), latest: rec('new', T + DAY), count: 2 },
      { task: 'kit', first: rec('solo', T, true, 'kit'), latest: null, count: 1 },
    ]);
  });
});
