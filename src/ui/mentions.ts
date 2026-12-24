/**
 * Words that a teaching text talks about (S64): `*soy*` is a Spanish mention, `~is~` an English one. The app shows both
 * in italics, and only the Spanish one is tagged as Spanish. A line break in the text is a line on the screen, and a
 * line that is nothing but one mention is a quoted sentence. The validator refuses a stray mark; here it is dropped. Pure.
 */
export interface Segment {
  text: string;
  /** Set on a mention: its language */
  lang?: 'es' | 'en';
}

export interface TextLine {
  segments: Segment[];
  /** The whole line is one mention among other lines: a quoted sentence, shown upright on its own line */
  quote: boolean;
}

const MENTION = /\*([^*~\n]+)\*|~([^*~\n]+)~/g;
const STRAY = /[*~]/g;

/** The text without its marks, for accessible names, comparisons and tests. */
export const plainText = (text: string): string => text.replace(STRAY, '');

export function mentions(text: string): Segment[] {
  const out: Segment[] = [];
  const plain = (s: string) => {
    const clean = plainText(s);
    if (clean) out.push({ text: clean });
  };
  let at = 0;
  for (const m of text.matchAll(MENTION)) {
    plain(text.slice(at, m.index));
    out.push(m[1] !== undefined ? { text: m[1], lang: 'es' } : { text: m[2] ?? '', lang: 'en' });
    at = m.index + m[0].length;
  }
  plain(text.slice(at));
  return out;
}

export function textLines(text: string): TextLine[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.map((l) => {
    const segments = mentions(l);
    return { segments, quote: lines.length > 1 && segments.length === 1 && segments[0]?.lang !== undefined };
  });
}
