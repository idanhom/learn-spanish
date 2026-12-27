/**
 * The cast as flat drawings: a bust in a 120 by 150 box, feet of the drawing at y = 150. The face carries the mood,
 * because a reply has to show on it. Colours are fixed (a drawing looks the same in light and dark mode).
 */
import type { ComponentChildren } from 'preact';

export type Mood = 'calm' | 'happy' | 'puzzled' | 'worried' | 'firm';
export const PERSONS = ['mariana', 'lupe', 'sofia', 'beto', 'guest_f', 'guest_m', 'tomas', 'ernesto', 'canela'] as const;
export type Person = (typeof PERSONS)[number];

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

function Sofia({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M84 40 Q112 40 108 74 Q106 92 94 98 Q98 70 82 54 z" fill="#5a3320" />
      <path d="M10 150 Q12 114 42 106 Q60 118 78 106 Q108 114 110 150 z" fill="#5fa8b8" />
      <path d="M46 106 L60 126 L74 106 L69 101 Q60 109 51 101 z" fill="#e8f4f5" />
      <rect x="78" y="124" width="16" height="11" rx="2" fill="#fff" />
      <path d="M86 126 v7 M82.5 129.5 h7" stroke="#c4473a" stroke-width="2" />
      <Head skin="#d9a47c" shade="#c58f68">
        <Face mood={mood} brow="#5a3320" lip="#a8483f" talking={talking} />
      </Head>
      <path d="M31 60 Q28 26 60 25 Q92 26 89 60 Q84 44 74 38 Q50 36 40 42 Q34 48 31 60 z" fill="#5a3320" />
      <circle cx="89" cy="44" r="5" fill="#d9543f" />
      <circle cx="34" cy="76" r="2" fill="#f4ecdd" />
      <circle cx="86" cy="76" r="2" fill="#f4ecdd" />
    </>
  );
}

function Beto({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M6 150 Q8 112 42 104 Q60 116 78 104 Q112 112 114 150 z" fill="#f4f1ea" />
      <path d="M60 114 V150" stroke="#cfc8bb" stroke-width="2" />
      <g fill="#4f7f3b"><circle cx="54" cy="126" r="2" /><circle cx="54" cy="138" r="2" /><circle cx="66" cy="126" r="2" /><circle cx="66" cy="138" r="2" /></g>
      <path d="M43 104 Q60 120 77 104 L72 99 Q60 109 48 99 z" fill="#d9543f" />
      <Head skin="#b87a50" shade="#a2683f">
        <path d="M36 72 Q40 96 60 98 Q80 96 84 72 Q80 88 70 88 Q60 85 50 88 Q40 88 36 72 z" fill="#241815" fill-opacity="0.55" />
        <Face mood={mood} brow="#241815" lip="#8c3d35" talking={talking} />
      </Head>
      <path d="M33 52 Q32 42 40 38 L80 38 Q88 42 87 52 Q74 45 60 46 Q46 45 33 52 z" fill="#241815" />
      <path d="M32 40 Q30 18 60 17 Q90 18 88 40 Q60 32 32 40 z" fill="#d9543f" />
      <path d="M86 36 l12 -5 l-3 9 z" fill="#d9543f" />
      <g fill="#f6dfb8"><circle cx="46" cy="28" r="1.8" /><circle cx="60" cy="25" r="1.8" /><circle cx="74" cy="28" r="1.8" /></g>
    </>
  );
}

function GuestF({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M28 58 Q24 22 60 21 Q96 22 92 58 Q94 78 86 88 L34 88 Q26 78 28 58 z" fill="#7d7672" />
      <path d="M8 150 Q10 114 42 105 Q60 117 78 105 Q110 114 112 150 z" fill="#4f7f3b" />
      <path d="M8 150 Q12 116 40 106 L58 150 z M112 150 Q108 116 80 106 L62 150 z" fill="#3c6330" />
      <Head skin="#cf9a72" shade="#ba855e">
        <Face mood={mood} brow="#6d6662" lip="#a04a48" talking={talking} lines />
      </Head>
      <path d="M31 58 Q32 28 60 27 Q88 28 89 58 Q84 40 60 37 Q36 40 31 58 z" fill="#7d7672" />
      <path d="M44 106 Q60 122 76 106" fill="none" stroke="#f4ecdd" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round" />
    </>
  );
}

function GuestM({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M6 150 Q8 112 42 104 Q60 116 78 104 Q112 112 114 150 z" fill="#3f6d8c" />
      <path d="M46 103 L60 122 L74 103" fill="none" stroke="#d9e6ee" stroke-width="5" />
      <Head skin="#c08a62" shade="#aa7550">
        <Face mood={mood} brow="#4a3a32" lip="#8c4038" talking={talking} lines />
        <path d="M48 78 Q60 70 72 78 Q60 76 48 78 z" fill="#4a3a32" />
      </Head>
      <path d="M33 56 Q34 44 38 40 L38 52 z M87 56 Q86 44 82 40 L82 52 z" fill="#4a3a32" />
    </>
  );
}

function Tomas({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M6 150 Q8 112 42 104 Q60 116 78 104 Q112 112 114 150 z" fill="#39424e" />
      <path d="M44 104 L60 150 L76 104 L69 100 Q60 110 51 100 z" fill="#efe9dc" />
      <path d="M44 104 L52 150 M76 104 L68 150" stroke="#252c36" stroke-width="3" />
      <Head skin="#c48c62" shade="#ad774f">
        <Face mood={mood} brow="#1d1715" lip="#8f4038" talking={talking} />
      </Head>
      <path d="M32 58 Q26 24 62 24 Q94 26 88 58 Q84 46 78 42 Q58 46 44 36 Q36 44 32 58 z" fill="#1d1715" />
    </>
  );
}

/** Don Ernesto, about 65, owner of the restaurant across the street: white hair combed back, a moustache, a waistcoat with a watch chain. */
function Ernesto({ mood, talking }: { mood: Mood; talking: boolean }) {
  return (
    <>
      <path d="M6 150 Q8 112 42 104 Q60 116 78 104 Q112 112 114 150 z" fill="#f4f1ea" />
      <path d="M20 150 Q22 120 44 108 L60 150 z M100 150 Q98 120 76 108 L60 150 z" fill="#2f4a3c" />
      <path d="M46 103 L60 120 L74 103 L69 99 Q60 108 51 99 z" fill="#fff" />
      <path d="M55 112 l5 4 l5 -4 l-2 9 h-6 z" fill="#8d2f4f" />
      <path d="M40 132 Q50 140 58 134" fill="none" stroke="#e3b341" stroke-width="1.8" />
      <g fill="#e3b341"><circle cx="52" cy="128" r="1.6" /><circle cx="52" cy="140" r="1.6" /></g>
      <Head skin="#c48a62" shade="#ad754f">
        <Face mood={mood} brow="#d8d3ce" lip="#8a4038" talking={talking} lines />
        <path d="M47 77 Q53 72 60 76 Q67 72 73 77 Q66 80 60 78 Q54 80 47 77 z" fill="#e4e0db" />
      </Head>
      <path d="M32 56 Q30 26 60 25 Q90 26 88 56 Q84 40 70 36 Q52 34 40 40 Q34 46 32 56 z" fill="#e4e0db" />
      <path d="M33 56 Q33 46 37 42 L37 60 z M87 56 Q87 46 83 42 L83 60 z" fill="#cfcac4" />
    </>
  );
}

/** Doña Lupe's cat, cinnamon brown: sits where people stand, and says nothing. */
function Canela({ mood }: { mood: Mood; talking: boolean }) {
  const shut = mood === 'happy';
  return (
    <g stroke-linecap="round">
      <path d="M88 144 Q116 138 106 108 Q102 98 108 90" fill="none" stroke="#a8622f" stroke-width="9" />
      <path d="M34 150 Q30 108 60 102 Q90 108 86 150 z" fill="#c47a3d" />
      <path d="M48 150 Q46 122 60 116 Q74 122 72 150 z" fill="#f2dcb8" />
      <path d="M36 82 L34 54 L52 68 z M84 82 L86 54 L68 68 z" fill="#c47a3d" />
      <path d="M39 73 L38 61 L47 69 z M81 73 L82 61 L73 69 z" fill="#e8a98c" />
      <ellipse cx="60" cy="86" rx="27" ry="23" fill="#c47a3d" />
      <path d="M60 64 v10 M51 66 l2 8 M69 66 l-2 8" stroke="#8a4c22" stroke-width="3" />
      <ellipse cx="60" cy="96" rx="12" ry="8" fill="#f2dcb8" />
      {shut
        ? <path d="M44 86 Q49 81 54 86 M66 86 Q71 81 76 86" fill="none" stroke={INK} stroke-width="2.4" />
        : <g><ellipse cx="49" cy="85" rx="4.4" ry="5" fill="#d8c94a" /><ellipse cx="71" cy="85" rx="4.4" ry="5" fill="#d8c94a" /><ellipse cx="49" cy="85" rx="1.6" ry="4.2" fill={INK} /><ellipse cx="71" cy="85" rx="1.6" ry="4.2" fill={INK} /></g>}
      <path d="M57 92 h6 l-3 3.4 z" fill="#9c4a3c" />
      <path d="M60 95 Q57 100 53 98 M60 95 Q63 100 67 98" fill="none" stroke={INK} stroke-width="1.6" />
      <path d="M44 95 l-16 -3 M44 98 l-15 3 M76 95 l16 -3 M76 98 l15 3" stroke="#f8ead0" stroke-width="1.2" />
    </g>
  );
}

const DRAWN: Record<Person, (p: { mood: Mood; talking: boolean }) => ComponentChildren> = {
  mariana: Mariana, lupe: Lupe, sofia: Sofia, beto: Beto, guest_f: GuestF, guest_m: GuestM, tomas: Tomas, ernesto: Ernesto, canela: Canela,
};

/** One person in the 120 by 150 box, placed by the caller's transform. */
export function PersonArt({ who, mood = 'calm', talking = false }: { who: Person; mood?: Mood | undefined; talking?: boolean | undefined }) {
  const Drawn = DRAWN[who];
  return <Drawn mood={mood} talking={talking} />;
}
