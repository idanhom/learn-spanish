import { describe, expect, test } from 'vitest';
import { isBlocked } from '../../src/voices/blocklist';
import { isNetworkVoice, normLang, pickVoice, rankOf, rankVoices, type VoiceLike } from '../../src/voices/picker';
import lists from '../fixtures/voices/lists.json';

const L = lists as unknown as Record<string, VoiceLike[]>;
const all = Object.entries(L).filter(([k]) => k !== 'note').flatMap(([, v]) => v);
const names = (vs: VoiceLike[]) => vs.map((v) => v.name);

describe('voice picker (SPE-03, SPE-04)', () => {
  test('rejects Google español voices, every Edge Online (Natural) voice and every Android -network voice', () => {
    const kept = rankVoices(all);
    expect(names(kept)).not.toContain('Google español');
    expect(names(kept)).not.toContain('Google español de Estados Unidos');
    expect(kept.some((v) => /Online \(Natural\)/.test(v.name))).toBe(false);
    expect(kept.some((v) => /-network/.test(v.voiceURI ?? ''))).toBe(false);
    // Even when marked local, a network voice is refused.
    expect(isNetworkVoice({ name: 'Microsoft Dalia Online (Natural) - Spanish (Mexico)', lang: 'es-MX', localService: true })).toBe(true);
    expect(isNetworkVoice({ name: 'Español México', lang: 'es-MX', localService: true, voiceURI: 'es-mx-x-mxb-network' })).toBe(true);
  });

  test('picks Microsoft Sabina (Mexico) over Microsoft Helena (Spain) for an es-MX item', () => {
    expect(pickVoice(L.windows_edge ?? [])?.name).toBe('Microsoft Sabina - Spanish (Mexico)');
    expect(pickVoice(L.windows_edge ?? [], 'es-ES')?.name).toBe('Microsoft Helena - Spanish (Spain)');
  });

  test('es-ES voices only for items tagged es-ES', () => {
    const spainOnly: VoiceLike[] = [{ name: 'Mónica', lang: 'es-ES', localService: true }];
    expect(pickVoice(spainOnly)).toBeNull();
    expect(pickVoice(spainOnly, 'es-ES')?.name).toBe('Mónica');
  });

  test('a Chrome desktop list with only network voices gives no voice', () => {
    expect(pickVoice(L.chrome_desktop ?? [])).toBeNull();
  });

  test('drops Readium novelty and low-quality names, with or without the bracketed language', () => {
    expect(pickVoice(L.chrome_mac ?? [])?.name).toBe('Paulina');
    expect(isBlocked('Eddy (Spanish (Mexico))')).toBe(true);
    expect(isBlocked('Malas noticias')).toBe(true);
    expect(isBlocked('eSpeak Spanish (Spain)')).toBe(true);
    expect(isBlocked('Paulina')).toBe(false);
  });

  test('normalises lang and ranks es-MX, es-US, es-419, other Latin American tags', () => {
    expect(normLang('es_US')).toBe('es-us');
    expect(pickVoice(L.android_chrome ?? [])?.voiceURI).toBe('es-us-x-esc-local');
    expect(pickVoice(L.linux_firefox ?? [])?.name).toBe('Spanish (Latin America)');
    expect(pickVoice(L.chromeos ?? [])?.name).toBe('Chrome OS español de Estados Unidos');
    expect([rankOf('es-MX'), rankOf('es-US'), rankOf('es-419'), rankOf('es-AR')]).toEqual([0, 1, 2, 3]);
    expect(rankOf('es')).toBeNull();
    expect(rankOf('en-US')).toBeNull();
    expect(rankOf('es-ES')).toBeNull();
  });
});
