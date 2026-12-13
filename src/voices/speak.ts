/**
 * Speaking learner-typed text with a local voice (SPE-02, SPE-03). Only for text the learner wrote (personal-kit
 * answers, free answers, card notes, typed dialogue turns); curriculum text always plays its generated clip.
 * Voices are read at once and again on `voiceschanged`, waiting at most 2 seconds. With no usable voice nothing is
 * spoken and the caller shows "No offline Spanish voice on this device". Never `SpeechRecognition` (ARC-24).
 */
import { stopAudio } from '../audio/player';
import { pickVoice, type VoiceVariant } from './picker';

export const VOICES_WAIT_MS = 2000;

function synth(): SpeechSynthesis | undefined {
  return typeof window === 'undefined' ? undefined : window.speechSynthesis;
}

/** The device's voices, waiting up to 2 s for `voiceschanged` when the first read is empty. */
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const s = synth();
  if (!s) return Promise.resolve([]);
  const now = s.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => {
      s.removeEventListener('voiceschanged', done);
      clearTimeout(timer);
      resolve(s.getVoices());
    };
    const timer = setTimeout(done, VOICES_WAIT_MS);
    s.addEventListener('voiceschanged', done);
  });
}

export async function localVoice(variant: VoiceVariant = 'es-MX'): Promise<SpeechSynthesisVoice | null> {
  return pickVoice(await loadVoices(), variant);
}

export type SpeakResult = 'spoken' | 'no_voice' | 'error';

/** Speak `text` with the picked local voice. Resolves when speech ends. */
export async function speakTyped(text: string, variant: VoiceVariant = 'es-MX'): Promise<SpeakResult> {
  const s = synth();
  const clean = text.trim();
  if (!s || !clean) return 'no_voice';
  const voice = await localVoice(variant);
  if (!voice) return 'no_voice';
  stopAudio();
  s.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(clean);
    u.voice = voice;
    u.lang = voice.lang;
    u.onend = () => resolve('spoken');
    u.onerror = () => resolve('error');
    s.speak(u);
  });
}
