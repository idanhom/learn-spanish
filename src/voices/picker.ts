/**
 * The local voice picker for text the learner typed (SPE-02 to SPE-04). Pure, so it is tested against mocked
 * voice lists. Order of the rules (SPE-03): normalise `lang` (lowercase, `_` to `-`); keep only voices with
 * `localService === true`; drop network voices that some browsers still mark local (Edge "Online (Natural)",
 * Android "-network", Chrome's "Google" voices) and the Readium novelty and very-low-quality names; rank es-MX,
 * then es-US, es-419 and other Latin American tags; es-ES only for items tagged es-ES. Regionless `es` is not
 * ranked, because it names no variety. Nothing left means no voice: the caller shows a note and speaks nothing.
 */
import { isBlocked } from './blocklist';

export interface VoiceLike {
  name: string;
  lang: string;
  localService: boolean;
  voiceURI?: string;
  default?: boolean;
}

export type VoiceVariant = 'es-MX' | 'es-ES';

/** Latin American region tags after es-MX, es-US and es-419. */
const LATAM = ['ar', 'bo', 'cl', 'co', 'cr', 'cu', 'do', 'ec', 'gt', 'hn', 'ni', 'pa', 'pe', 'pr', 'py', 'sv', 'uy', 've'];

export const normLang = (lang: string): string => lang.trim().toLowerCase().replace(/_/g, '-');

/** Network voices, whatever `localService` says. */
export function isNetworkVoice(v: VoiceLike): boolean {
  const id = `${v.name} ${v.voiceURI ?? ''}`.toLowerCase();
  return /online \(natural\)/.test(id) || /-network\b/.test(id) || /^google\s/i.test(v.name.trim());
}

/** Rank of a voice for the variant, lower first; null when it may not be used. */
export function rankOf(lang: string, variant: VoiceVariant = 'es-MX'): number | null {
  const l = normLang(lang);
  const [base, region = ''] = l.split('-');
  if (base !== 'es' || !region) return null;
  if (region === 'es') return variant === 'es-ES' ? 0 : null;
  const shift = variant === 'es-ES' ? 1 : 0;
  if (region === 'mx') return shift;
  if (region === 'us') return shift + 1;
  if (region === '419') return shift + 2;
  if (LATAM.includes(region)) return shift + 3;
  return null;
}

/** Usable voices in rank order (stable within a rank). */
export function rankVoices<V extends VoiceLike>(voices: readonly V[], variant: VoiceVariant = 'es-MX'): V[] {
  const ranked: { v: V; r: number; i: number }[] = [];
  voices.forEach((v, i) => {
    if (v.localService !== true || isNetworkVoice(v) || isBlocked(v.name)) return;
    const r = rankOf(v.lang, variant);
    if (r !== null) ranked.push({ v, r, i });
  });
  ranked.sort((a, b) => a.r - b.r || a.i - b.i);
  return ranked.map((x) => x.v);
}

export function pickVoice<V extends VoiceLike>(voices: readonly V[], variant: VoiceVariant = 'es-MX'): V | null {
  return rankVoices(voices, variant)[0] ?? null;
}
