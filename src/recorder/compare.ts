/**
 * Compare (SPE-17): one tap plays the model, then the learner's take, with the learner's gain set from the voiced
 * RMS measured while recording so it plays at the model's level (-20 dBFS). The learner's copy plays through a
 * GainNode, because an audio element's volume cannot go above 1. The context is created and resumed at the start
 * of the tap, before the model plays, so browsers that need a gesture to start audio allow it.
 */
import { LEARNER_VOICE } from '../audio/manifest';
import { playText, stopAudio } from '../audio/player';
import type { Recording } from '../store/db';
import { dbToGain, matchGainDb } from './levels';

let ctx: AudioContext | null = null;
let el: HTMLAudioElement | null = null;
let gain: GainNode | null = null;

function graph(): { el: HTMLAudioElement; gain: GainNode | null } {
  el ??= new Audio();
  if (!gain) {
    try {
      ctx ??= new AudioContext();
      const src = ctx.createMediaElementSource(el);
      gain = ctx.createGain();
      src.connect(gain).connect(ctx.destination);
    } catch {
      gain = null;
    }
  }
  void ctx?.resume().catch(() => undefined);
  return { el, gain };
}

/** Call at the start of the tap. */
export function primePlayback(): void {
  graph();
}

export function learnerGainDb(rec: Pick<Recording, 'voicedDb'>): number {
  return rec.voicedDb === undefined ? 0 : matchGainDb(rec.voicedDb);
}

/** Play one stored take, loudness-matched to the model level. */
export async function playRecording(rec: Recording): Promise<void> {
  const g = graph();
  const linear = dbToGain(learnerGainDb(rec));
  if (g.gain) {
    g.gain.gain.value = linear;
    g.el.volume = 1;
  } else g.el.volume = Math.min(1, linear);
  const url = URL.createObjectURL(rec.blob);
  try {
    g.el.src = url;
    await new Promise<void>((resolve) => {
      const done = () => {
        g.el.removeEventListener('ended', done);
        g.el.removeEventListener('error', done);
        g.el.removeEventListener('pause', done);
        resolve();
      };
      g.el.addEventListener('ended', done);
      g.el.addEventListener('error', done);
      g.el.addEventListener('pause', done);
      g.el.play().catch(done);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Model then learner, one tap. `model` is the clip text (null when the model has no clip, such as `{name}`). */
export async function compare(model: string | null, rec: Recording): Promise<void> {
  primePlayback();
  stopRecordingPlayback();
  if (model) await playText(model, { voice: LEARNER_VOICE });
  await playRecording(rec);
}

export function stopRecordingPlayback(): void {
  el?.pause();
  stopAudio();
}
