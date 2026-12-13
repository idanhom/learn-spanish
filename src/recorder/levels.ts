/**
 * Loudness for record-and-compare (SPE-15, SPE-17), pure. The AudioWorklet sends each block's sum of squares; the
 * meter keeps the RMS over the whole take and over voiced blocks only (blocks above a gate), and the voiced time.
 * Compare plays the model, then the learner with a gain that brings the learner's voiced RMS to the model's level:
 * model clips are normalised to -20 dBFS RMS by the audio pipeline (audio.md), so the target is -20 dBFS. The gain
 * is clamped, so a near-silent take is not blown up into noise; within the clamp the result lands on the model's
 * level, well inside the 3 dB of SPE-17. The MediaRecorder file is never decoded for any of this.
 */
import { MODEL_RMS_DBFS, RECORD_GAIN_MAX_DB, RECORD_VOICE_GATE_DBFS } from '../config';

export const SILENCE_DBFS = -120;

export function dbfs(rms: number): number {
  return rms > 0 ? Math.max(SILENCE_DBFS, 20 * Math.log10(rms)) : SILENCE_DBFS;
}

export function rmsOf(samples: ArrayLike<number>): { sumSq: number; n: number } {
  let sumSq = 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i] as number;
    sumSq += s * s;
  }
  return { sumSq, n: samples.length };
}

export interface LevelSummary {
  /** RMS of the whole take, dBFS */
  rmsDb: number;
  /** RMS over voiced blocks, dBFS (the level Compare matches) */
  voicedDb: number;
  voicedMs: number;
  totalMs: number;
}

export class LevelMeter {
  private sumSq = 0;
  private n = 0;
  private vSumSq = 0;
  private vN = 0;

  constructor(readonly sampleRate: number, readonly gateDb: number = RECORD_VOICE_GATE_DBFS) {}

  /** One block from the worklet. */
  add(sumSq: number, n: number): void {
    if (n <= 0) return;
    this.sumSq += sumSq;
    this.n += n;
    if (dbfs(Math.sqrt(sumSq / n)) > this.gateDb) {
      this.vSumSq += sumSq;
      this.vN += n;
    }
  }

  summary(): LevelSummary {
    const rms = this.n ? Math.sqrt(this.sumSq / this.n) : 0;
    const vrms = this.vN ? Math.sqrt(this.vSumSq / this.vN) : rms;
    return {
      rmsDb: dbfs(rms), voicedDb: dbfs(vrms),
      voicedMs: Math.round((this.vN / this.sampleRate) * 1000), totalMs: Math.round((this.n / this.sampleRate) * 1000),
    };
  }
}

/** Gain in dB that brings the learner's level to the model's, clamped to +-RECORD_GAIN_MAX_DB. */
export function matchGainDb(learnerDb: number, modelDb: number = MODEL_RMS_DBFS, maxDb: number = RECORD_GAIN_MAX_DB): number {
  if (learnerDb <= SILENCE_DBFS) return 0;
  return Math.max(-maxDb, Math.min(maxDb, modelDb - learnerDb));
}

export const dbToGain = (db: number): number => 10 ** (db / 20);

/** The playback copy's type (SPE-15): the first of webm/opus and mp4 the browser records, else the default. */
export const RECORD_TYPES = ['audio/webm;codecs=opus', 'audio/mp4'] as const;
export function pickMime(isTypeSupported: (t: string) => boolean): string | null {
  return RECORD_TYPES.find((t) => isTypeSupported(t)) ?? null;
}
