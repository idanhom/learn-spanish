/**
 * Split Spanish text for display: word tokens (tappable for a gloss, APP-07), `{placeholders}` (filled with the
 * learner's name, never tappable) and the text between. Token indexes match `tokens()` and `resolveTokens()`,
 * which ignore placeholders. Glosses come from the resolver of src/content, the validator's order (pure).
 */
import { t } from '../copy';
import type { LexiconIndex } from '../content/lexicon';
import type { ResolvedToken } from '../content/resolve';
import { LETTERS, nfc } from '../content/text';
import { lexemeAudio } from '../exercises/texts';

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'token'; text: string; index: number }
  | { kind: 'slot'; name: string };

const SEG_RE = new RegExp(`\\{([a-z_]+)\\}|[${LETTERS}]+`, 'g');

export function segments(text: string): Segment[] {
  const s = nfc(text);
  const out: Segment[] = [];
  let last = 0;
  let index = 0;
  for (const m of s.matchAll(SEG_RE)) {
    if (m.index > last) out.push({ kind: 'text', text: s.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: 'slot', name: m[1] });
    else out.push({ kind: 'token', text: m[0], index: index++ });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ kind: 'text', text: s.slice(last) });
  return out;
}

/** Fill `{name}` with the learner's name for display (app-architecture "Content loading"). */
export const fillName = (text: string, name: string): string => text.replace(/\{name\}/g, name);

export interface GlossInfo {
  /** The form as written, or the whole chunk */
  head: string;
  gloss: string;
  /** "from ser", for an inflected form */
  lemma?: string;
  /** "present, I" from the form's tense and person tags */
  tags?: string;
  note?: string;
  /** Lexeme or chunk id, for the lookup exposure and the word's clip */
  id?: string;
  /** The tapped form, when it is not the lemma: heard itself when it has a clip */
  form?: string;
  /** The lexeme's own clip text (a tapped word plays it, app-architecture "Audio") */
  audio?: string;
}

export function glossInfo(r: ResolvedToken, written: string, index: LexiconIndex | null): GlossInfo {
  const res = r.res;
  if (res.kind === 'name') return { head: written, gloss: t('common.name_tag') };
  if (res.kind === 'glossed') return { head: written, gloss: res.gloss };
  if (res.kind === 'unknown' || !index) return { head: written, gloss: t('gloss.none') };
  const lx = index.lexeme(res.id);
  if (!lx) return { head: written, gloss: t('gloss.none') };
  const info: GlossInfo = { head: res.kind === 'chunk' ? lx.es : written, gloss: lx.gloss_en, id: lx.id, audio: lexemeAudio(lx) };
  if (res.kind === 'chunk') {
    if (lx.function_en) info.note = lx.function_en;
    return info;
  }
  const lemma = lx.article ? `${lx.article} ${lx.es}` : lx.es;
  if (r.token !== nfc(lx.es).toLowerCase()) {
    info.lemma = t('gloss.from', { lemma });
    info.form = written;
  }
  const tags = index.formTags(r.token);
  const parts = [tags?.t ? t(`gloss.tense.${tags.t}`) : '', tags?.p ? t(`gloss.person.${tags.p}`) : ''].filter(Boolean);
  if (parts.length) info.tags = parts.join(', ');
  if (res.kind === 'later') info.note = t('gloss.later');
  return info;
}
