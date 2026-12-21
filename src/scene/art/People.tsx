/**
 * The cast as flat drawings: a bust in a 120 by 150 box, feet of the drawing at y = 150. The face carries the mood,
 * because a reply has to show on it. Colours are fixed (a drawing looks the same in light and dark mode).
 */
import type { ComponentChildren } from 'preact';

export type Mood = 'calm' | 'happy' | 'puzzled' | 'worried' | 'firm';
export type Person = 'mariana' | 'lupe';

const INK = '#2b211d';

interface FaceProps {
  mood: Mood;
  /** Brow colour, the hair's own */
  brow: string;
  lip: string;
  talking: boolean;
  /** Small lines at the eyes and mouth */
  lines?: boolean;
}

/** Brow end heights, left outer, left inner, right inner, right outer, relative to y = 53. */
const BROWS: Record<Mood, [number, number, number, number]> = {
  calm: [0, -1, -1, 0],
  happy: [-1, -3, -3, -1],
  puzzled: [1, 1, -5, -4],
  worried: [2, -4, -4, 2],
  firm: [-3, 2, 2, -3],
};

const MOUTHS: Record<Mood, string> = {
  calm: 'M53 81 Q60 84 67 81',
  happy: 'M50 78 Q60 90 70 78',
  puzzled: 'M54 83 Q59 79 66 82',
  worried: 'M53 84 Q60 79 67 84',
  firm: 'M53 82 L67 82',
};

function Face({ mood, brow, lip, talking, lines }: FaceProps) {
  const [a, b, c, d] = BROWS[mood];
  const smiling = mood === 'happy' && !talking;
  return (
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d={`M42 ${53 + a} Q47 ${50 + (a + b) / 2} 53 ${53 + b}`} stroke={brow} stroke-width="2.6" />
      <path d={`M67 ${53 + c} Q73 ${50 + (c + d) / 2} 78 ${53 + d}`} stroke={brow} stroke-width="2.6" />
      {smiling ? (
        <>
          <path d="M44 63 Q48 58 52 63" stroke={INK} stroke-width="2.4" />
          <path d="M68 63 Q72 58 76 63" stroke={INK} stroke-width="2.4" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="62" rx="2.8" ry={mood === 'firm' ? 2.3 : 3.4} fill={INK} />
          <ellipse cx="72" cy="62" rx="2.8" ry={mood === 'firm' ? 2.3 : 3.4} fill={INK} />
          <circle cx="49" cy="60.8" r="0.9" fill="#fff" />
          <circle cx="73" cy="60.8" r="0.9" fill="#fff" />
        </>
      )}
      <path d="M60 64 Q57.5 71 61 72" stroke={INK} stroke-opacity="0.45" stroke-width="1.6" />
      {lines && (
        <g stroke={INK} stroke-opacity="0.3" stroke-width="1.2">
          <path d="M38 65 l-3 2 M38 68 l-2.5 3 M82 65 l3 2 M82 68 l2.5 3" />
          <path d="M48 74 Q46 79 48 83 M72 74 Q74 79 72 83" />
        </g>
      )}
      {talking ? (
        <ellipse cx="60" cy="82" rx={mood === 'happy' ? 7 : 5} ry="4.5" fill="#6d2323" stroke={lip} stroke-width="2" />
      ) : (
        <path d={MOUTHS[mood]} stroke={lip} stroke-width="2.6" fill={mood === 'happy' ? '#fff' : 'none'} />
      )}
    </g>
  );
}

function Head({ skin, shade, children }: { skin: string; shade: string; children: ComponentChildren }) {
  return (
    <>
      <path d="M51 86 h18 v18 q-9 9 -18 0 z" fill={shade} />
      <circle cx="34" cy="66" r="5" fill={shade} />
      <circle cx="86" cy="66" r="5" fill={shade} />
      <path d="M34 56 Q34 32 60 32 Q86 32 86 56 Q86 80 72 91 Q60 99 48 91 Q34 80 34 56 z" fill={skin} />
      {children}
    </>
  );
}

function Mariana({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M27 60 Q22 22 60 20 Q98 22 93 60 Q94 92 101 108 Q88 116 78 106 L42 106 Q32 116 19 108 Q26 92 27 60 z" fill="#33211c" />
      <path d="M10 150 Q12 114 42 106 Q60 118 78 106 Q108 114 110 150 z" fill="#e0a526" />
      <path d="M44 105 Q60 124 76 105 L70 101 Q60 110 50 101 z" fill="#f6e3b4" />
      <Head skin="#c98d63" shade="#b57a52">
        <Face mood={mood} brow="#33211c" lip="#9c4038" talking={talking} />
      </Head>
      <path d="M32 58 Q32 28 62 27 Q90 28 88 58 Q82 42 68 38 Q50 50 32 58 z" fill="#33211c" />
      <g fill="none" stroke="#7a2e39" stroke-width="2">
        <rect x="39" y="55" width="18" height="14" rx="6" />
        <rect x="63" y="55" width="18" height="14" rx="6" />
        <path d="M57 61 Q60 59 63 61" />
      </g>
      <circle cx="34" cy="75" r="2.4" fill="#2c8a86" />
      <circle cx="86" cy="75" r="2.4" fill="#2c8a86" />
    </>
  );
}

function Lupe({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <circle cx="60" cy="19" r="13" fill="#b9b4b0" />
      <path d="M50 17 Q60 24 70 17" fill="none" stroke="#98928e" stroke-width="1.6" />
      <path d="M29 60 Q26 24 60 23 Q94 24 91 60 Q88 72 84 74 L36 74 Q32 72 29 60 z" fill="#c9c5c1" />
      <path d="M6 150 Q8 114 42 104 Q60 116 78 104 Q112 114 114 150 z" fill="#8d2f4f" />
      <path d="M36 150 L40 116 Q60 126 80 116 L84 150 z" fill="#f4ecdd" />
      <path d="M40 116 L43 104 M80 116 L77 104" stroke="#f4ecdd" stroke-width="5" />
      <g fill="#d9543f"><circle cx="50" cy="137" r="3" /><circle cx="60" cy="141" r="3" /><circle cx="70" cy="137" r="3" /></g>
      <Head skin="#bd8059" shade="#a86d49">
        <Face mood={mood} brow="#8f8883" lip="#94423c" talking={talking} lines />
      </Head>
      <path d="M32 57 Q34 30 60 29 Q86 30 88 57 Q80 41 60 39 Q40 41 32 57 z" fill="#c9c5c1" />
      <path d="M60 29 L60 39" stroke="#a39d99" stroke-width="1.4" />
      <circle cx="34" cy="75" r="2.8" fill="#e3b341" />
      <circle cx="86" cy="75" r="2.8" fill="#e3b341" />
    </>
  );
}

const DRAWN = { mariana: Mariana, lupe: Lupe };

/** One person in the 120 by 150 box, placed by the caller's transform. */
export function PersonArt({ who, mood = 'calm', talking = false }: { who: Person; mood?: Mood | undefined; talking?: boolean | undefined }) {
  const Drawn = DRAWN[who];
  return <Drawn mood={mood} talking={talking} />;
}
