import { describe, expect, it } from 'vitest';
import { marker } from '../../src/ui/SpanishText';

/** The words of a text that a highlight marks. */
function marked(text: string, highlight: string): string[] {
  const mark = marker(text, highlight);
  return [...text.matchAll(/[\p{L}\p{N}]+/gu)].filter((m) => mark(m.index, m[0].length)).map((m) => m[0]);
}

describe('the marked words of a line', () => {
  it('marks a small word, not the end of a longer one before it', () => {
    expect(marked('¿A la terminal? No, este no. Este va al centro.', 'al')).toEqual(['al']);
    expect(marked('La sala es la grande.', 'la')).toEqual(['la']);
  });
  it('marks the first place and several words', () => {
    expect(marked('Yo me bajo aquí. ¿Me bajo?', 'me bajo')).toEqual(['me', 'bajo']);
    expect(marked('Sí, sí.', 'sí')).toEqual(['sí']);
  });
  it('marks nothing where the words do not stand', () => {
    expect(marked('La terminal.', 'al')).toEqual([]);
    expect(marked('La terminal.', 'del')).toEqual([]);
  });
});
