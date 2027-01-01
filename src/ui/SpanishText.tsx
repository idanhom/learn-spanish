/**
 * Spanish text on screen (ARC-28, APP-07): `lang="es-MX"`, and every token tappable for a gloss once the item is
 * answered. Glosses come from the resolver of src/content (taught up to the unit on screen, then names, the local
 * glosses map, then later units). A lookup writes an `exposure` (source `lookup`) through `onLookup`, never a grade.
 * `{name}` shows the learner's name and is not tappable.
 */
import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { glossesFor, resolveTokens } from '../content/resolve';
import type { Unit } from '../content/types';
import { lexicon } from '../app/state';
import { GlossPanel } from './GlossPanel';
import { glossInfo, segments } from './segments';

export interface SpanishTextProps {
  text: string;
  /** False while the item is unanswered (mechanics "Text, captions and speed by context") */
  glossable?: boolean | undefined;
  unit?: Unit | undefined;
  scope?: { dialogue?: string; episode?: boolean } | undefined;
  name?: string | undefined;
  onLookup?: ((items: string[], token: string) => void) | undefined;
  class?: string | undefined;
  /** Render as a span with no gloss panel (inside a sentence or a button) */
  inline?: boolean | undefined;
  /** A span to mark, such as a grammar example's `highlight` */
  highlight?: string | undefined;
}

/** Character ranges of the segments, to mark a highlight span: its first place as whole words ("al" is not the end of "terminal"). */
export function marker(text: string, highlight: string | undefined): (from: number, len: number) => boolean {
  const s = text.normalize('NFC');
  const h = highlight?.normalize('NFC');
  const letter = (at: number) => /[\p{L}\p{N}]/u.test(s.charAt(at));
  const whole = (at: number, n: number) => at < 0 || (!(at > 0 && letter(at - 1) && letter(at)) && !(letter(at + n - 1) && letter(at + n)));
  let start = h ? s.indexOf(h) : -1;
  while (h && !whole(start, h.length)) start = s.indexOf(h, start + 1);
  if (!h || start < 0) return () => false;
  return (from, len) => from >= start && from + len <= start + h.length;
}

export function SpanishText(p: SpanishTextProps) {
  const index = lexicon.value;
  const [open, setOpen] = useState<number | null>(null);
  const segs = useMemo(() => segments(p.text), [p.text]);
  const unit = p.unit;
  const resolved = useMemo(
    () => (index && unit ? resolveTokens(p.text, index, unit.id, glossesFor(unit, p.scope ?? {})) : null),
    [index, unit, p.text, p.scope?.dialogue, p.scope?.episode],
  );
  const glossable = !p.inline && p.glossable !== false && resolved !== null;
  const name = p.name ?? '';
  const openRes = open === null ? undefined : resolved?.[open];
  const chunkId = openRes?.res.kind === 'chunk' ? openRes.res.id : undefined;
  const inChunk = (i: number) => {
    if (open === null || chunkId === undefined) return i === open;
    const same = (k: number) => { const r = resolved?.[k]?.res; return r?.kind === 'chunk' && r.id === chunkId; };
    if (!same(i)) return false;
    for (let k = Math.min(i, open); k <= Math.max(i, open); k++) if (!same(k)) return false;
    return true;
  };

  const marked = marker(p.text, p.highlight);
  let offset = 0;
  // A tappable word is a button, and a line may break on either side of one: its ¿, ¡, comma or full stop stays with it.
  const words: ComponentChildren[][] = [[]];
  const body: ComponentChildren[] = [];
  const close = () => {
    const w = words.pop() ?? [];
    if (w.length) body.push(w.length > 1 && glossable ? <span key={`w${body.length}`} class="tok-group">{w}</span> : w);
    words.push([]);
  };
  segs.forEach((s, k) => {
    const len = s.kind === 'slot' ? s.name.length + 2 : s.text.length;
    const mark = marked(offset, len);
    offset += len;
    const parts: ComponentChildren[] = s.kind === 'text' && (glossable || mark) ? s.text.split(/(\s+)/).filter(Boolean) : [piece(s, k)];
    parts.forEach((node, i) => {
      const space = typeof node === 'string' && /^\s+$/.test(node);
      // The space between two marked words keeps the colour and loses the underline: underlined, it reads as a blank.
      const out = mark ? <mark key={`m${k}.${i}`} class={space ? 'gap-space' : undefined}>{node}</mark> : node;
      if (space) {
        close();
        body.push(out);
      } else words[words.length - 1]?.push(out);
    });
  });
  close();

  function piece(s: (typeof segs)[number], k: number) {
    if (s.kind === 'text') return s.text;
    if (s.kind === 'slot') return <span key={k}>{s.name === 'name' ? name : ''}</span>;
    if (!glossable) return s.text;
    const on = inChunk(s.index);
    return (
      <button key={k} type="button" class={`tok${on ? ' tok-on' : ''}`} aria-expanded={open === s.index} onClick={() => {
        const next = open === s.index ? null : s.index;
        setOpen(next);
        const r = next === null ? undefined : resolved?.[next];
        if (r && (r.res.kind === 'known' || r.res.kind === 'chunk' || r.res.kind === 'later')) p.onLookup?.([r.res.id], r.token);
      }}>
        {s.text}
      </button>
    );
  }

  if (p.inline) return <span lang="es-MX" class={p.class}>{body}</span>;
  const tokenText = open === null ? '' : (segs.find((s) => s.kind === 'token' && s.index === open) as { text: string } | undefined)?.text ?? '';
  return (
    <div class="es-block">
      <p lang="es-MX" class={`es ${p.class ?? ''}`}>{body}</p>
      {openRes && <GlossPanel info={glossInfo(openRes, tokenText, index)} onClose={() => setOpen(null)} />}
    </div>
  );
}
