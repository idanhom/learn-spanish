/**
 * AudioWorklet for record-and-compare (SPE-15): reads the microphone's mono Float32 PCM and posts each block's sum
 * of squares and length to the page, which keeps the loudness (src/recorder/levels.ts). No audio leaves the worklet
 * except these two numbers per block, and nothing leaves the device. Bundled through Vite's `?worker&url`.
 */
export {};

declare const AudioWorkletProcessor: { new (): { readonly port: MessagePort } };
declare function registerProcessor(name: string, ctor: unknown): void;

class RmsProcessor extends AudioWorkletProcessor {
  process(inputs: Float32Array[][]): boolean {
    const ch = inputs[0]?.[0];
    if (ch && ch.length) {
      let sumSq = 0;
      for (let i = 0; i < ch.length; i++) {
        const s = ch[i] as number;
        sumSq += s * s;
      }
      this.port.postMessage([sumSq, ch.length]);
    }
    return true;
  }
}

registerProcessor('ls-rms', RmsProcessor);
