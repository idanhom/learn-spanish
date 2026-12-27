/**
 * Microphone capture for record-and-compare (SPE-15, SPE-16, SPE-06). One tap starts, one tap stops; the take stops
 * on its own at 30 seconds. `getUserMedia` asks for one channel with echo cancellation, noise suppression and
 * automatic gain off (no model plays while the microphone is open), and the attempt keeps `track.getSettings()`.
 * MediaRecorder writes the playback copy (webm/opus, else mp4); an AudioWorklet reads the PCM for loudness and
 * voiced time, at 16 kHz where the browser allows it. The audio session is `play-and-record` while the microphone
 * is open. Nothing is sent anywhere.
 */
import workletUrl from './rms-worklet.ts?worker&url';
import { setAudioSession, stopAudio } from '../audio/player';
import { RECORD_ANALYSIS_RATE, RECORD_MAX_MS } from '../config';
import { LevelMeter, pickMime, type LevelSummary } from './levels';

export type CaptureError = 'unsupported' | 'denied' | 'error';

export interface Take {
  blob: Blob;
  mime: string;
  durMs: number;
  level: LevelSummary | null;
  track: Record<string, unknown>;
  /** Stopped on its own at the limit (30 seconds unless the caller gave another) */
  capped: boolean;
}

export interface Capture {
  stop(): Promise<Take>;
  /** Called when the take stops on its own at 30 seconds */
  onCapped(fn: () => void): void;
}

export function micSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
}

async function analysis(stream: MediaStream): Promise<{ meter: LevelMeter; close: () => void } | null> {
  for (const rate of [RECORD_ANALYSIS_RATE, undefined]) {
    let ctx: AudioContext | null = null;
    try {
      ctx = rate ? new AudioContext({ sampleRate: rate }) : new AudioContext();
      await ctx.audioWorklet.addModule(workletUrl);
      const source = ctx.createMediaStreamSource(stream);
      // 'explicit' downmixes a stereo microphone to the one channel the worklet reads.
      const node = new AudioWorkletNode(ctx, 'ls-rms', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
      const meter = new LevelMeter(ctx.sampleRate);
      node.port.onmessage = (e: MessageEvent<[number, number]>) => meter.add(e.data[0], e.data[1]);
      source.connect(node);
      node.connect(ctx.destination); // the worklet writes silence; the connection keeps it processing
      await ctx.resume();
      const c = ctx;
      return { meter, close: () => void c.close().catch(() => undefined) };
    } catch {
      void ctx?.close().catch(() => undefined);
    }
  }
  return null;
}

function errorOf(e: unknown): CaptureError {
  const name = (e as { name?: string } | null)?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'NotReadableError') return 'unsupported';
  return 'error';
}

export async function startCapture(maxMs: number = RECORD_MAX_MS): Promise<{ ok: true; capture: Capture } | { ok: false; error: CaptureError }> {
  if (!micSupported()) return { ok: false, error: 'unsupported' };
  stopAudio();
  setAudioSession('play-and-record');
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
    });
  } catch (e) {
    setAudioSession('playback');
    return { ok: false, error: errorOf(e) };
  }
  const track = { ...(stream.getAudioTracks()[0]?.getSettings() ?? {}) } as Record<string, unknown>;
  const mime = pickMime((t) => MediaRecorder.isTypeSupported(t));
  let rec: MediaRecorder;
  try {
    rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  } catch {
    stream.getTracks().forEach((t) => t.stop());
    setAudioSession('playback');
    return { ok: false, error: 'unsupported' };
  }
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  const an = await analysis(stream);
  const started = performance.now();
  let capped = false;
  let cappedFn: (() => void) | null = null;
  const stopped = new Promise<Take>((resolve) => {
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      an?.close();
      setAudioSession('playback');
      const type = rec.mimeType || mime || 'audio/webm';
      resolve({ blob: new Blob(chunks, { type }), mime: type, durMs: Math.round(performance.now() - started), level: an?.meter.summary() ?? null, track, capped });
    };
  });
  const timer = setTimeout(() => {
    capped = true;
    if (rec.state !== 'inactive') rec.stop();
    cappedFn?.();
  }, maxMs);
  rec.start();
  return {
    ok: true,
    capture: {
      stop() {
        clearTimeout(timer);
        if (rec.state !== 'inactive') rec.stop();
        return stopped;
      },
      onCapped(fn) {
        cappedFn = fn;
      },
    },
  };
}
