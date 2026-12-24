/**
 * An authored English teaching text with the words it talks about in italics (S64). `<i>`, not `<em>`: a mentioned word
 * is not stressed. Only for texts of the course: never pass what the learner typed.
 */
import { mentions, textLines, type Segment } from './mentions';

const Segments = ({ of }: { of: Segment[] }) => (
  <>{of.map((s, i) => (s.lang ? <i key={i} class={s.text.includes(' ') ? 'mention' : 'mention mention-word'} lang={s.lang === 'es' ? 'es-MX' : undefined}>{s.text}</i> : s.text))}</>
);

export function EnglishText({ text }: { text: string }) {
  const lines = textLines(text);
  if (lines.length < 2) return <Segments of={mentions(text)} />;
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} class={l.quote ? 'text-line text-quote' : 'text-line'}><Segments of={l.segments} /></span>
      ))}
    </>
  );
}
