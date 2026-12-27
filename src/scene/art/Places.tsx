/** The other settings of the scenes, 360 by 220: streets, the square, the kitchen, doors, the terminal, the rooms above the fonda. */

import { t } from '../../copy';

const PLANTS = [18, 330];

export function StreetBack() {
  return (
    <>
      <rect width="360" height="220" fill="#bfe3ea" />
      <circle cx="312" cy="34" r="16" fill="#f7d774" />
      <path d="M0 74 Q60 44 120 70 Q200 34 280 66 Q330 52 360 66 V120 H0 z" fill="#9cc4a4" />
      <rect y="54" width="118" height="142" fill="#e59d77" />
      <rect x="118" y="40" width="140" height="156" fill="#4d8fc0" />
      <rect x="258" y="58" width="102" height="138" fill="#e9c46a" />
      <path d="M0 54 h118 v7 h-118 z M118 40 h140 v7 h-140 z M258 58 h102 v7 h-102 z" fill="#fff" fill-opacity="0.55" />
      {/* the blue house: door and windows */}
      <rect x="170" y="112" width="36" height="84" rx="2" fill="#7a4a2c" />
      <circle cx="199" cy="156" r="2.4" fill="#e3b341" />
      <g fill="#f8ead0" stroke="#2f5f86" stroke-width="3">
        <rect x="128" y="70" width="30" height="38" />
        <rect x="218" y="70" width="30" height="38" />
      </g>
      <path d="M143 70 v38 M233 70 v38 M128 88 h30 M218 88 h30" stroke="#2f5f86" stroke-width="2" />
      <g fill="#7a4a2c">
        <rect x="24" y="84" width="28" height="36" />
        <rect x="70" y="84" width="28" height="36" />
        <rect x="294" y="88" width="28" height="36" />
      </g>
      <g fill="#ffe9a8"><rect x="28" y="88" width="20" height="28" /><rect x="74" y="88" width="20" height="28" /><rect x="298" y="92" width="20" height="28" /></g>
      <path d="M0 24 Q180 52 360 20" stroke="#5b4a40" stroke-width="1.4" fill="none" />
    </>
  );
}

export function StreetFront() {
  return (
    <>
      <rect y="194" width="360" height="26" fill="#a79f94" />
      <path d="M0 194 h360" stroke="#857d73" stroke-width="3" />
      {PLANTS.map((x) => (
        <g key={x} transform={`translate(${x} 170)`}>
          <path d="M-8 14 h18 l-3 16 h-12 z" fill="#b8552f" />
          <path d="M1 14 Q-12 6 -8 -8 Q0 0 1 14 Q2 -4 10 -10 Q14 6 1 14" fill="#4f7f3b" />
        </g>
      ))}
    </>
  );
}

/** Night over the street: a dark sky with a moon where the sun was, and lit windows. */
export function NightFall() {
  return (
    <>
      <path d="M0 0 H360 V58 H258 V40 H118 V54 H0 z" fill="#24365a" />
      <rect y="40" width="360" height="156" fill="#1c2a4a" fill-opacity="0.5" />
      <circle cx="312" cy="30" r="12" fill="#f7eecb" />
      <g fill="#fff"><circle cx="40" cy="24" r="1.4" /><circle cx="92" cy="38" r="1.2" /><circle cx="160" cy="16" r="1.4" /><circle cx="232" cy="26" r="1.2" /></g>
      <g fill="#ffe08a"><rect x="28" y="88" width="20" height="28" /><rect x="131" y="73" width="24" height="32" /><rect x="298" y="92" width="20" height="28" /></g>
    </>
  );
}

/** Beside the church at night: where doña Lupe goes to think. */
export function SquareBack() {
  return (
    <>
      <rect width="360" height="220" fill="#24365a" />
      <circle cx="196" cy="32" r="13" fill="#f7eecb" />
      <g fill="#fff"><circle cx="30" cy="30" r="1.4" /><circle cx="150" cy="54" r="1.2" /><circle cx="236" cy="18" r="1.4" /><circle cx="344" cy="26" r="1.2" /></g>
      {/* the church */}
      <path d="M262 196 V84 q0 -30 30 -30 q30 0 30 30 V196 z" fill="#8f86a3" />
      <rect x="236" y="70" width="30" height="126" fill="#a197b3" />
      <path d="M232 70 L251 46 L270 70 z" fill="#6f5a78" />
      <path d="M251 46 v-16 M245 36 h12" stroke="#e3c989" stroke-width="3" />
      <rect x="245" y="82" width="12" height="18" rx="6" fill="#ffe08a" />
      <path d="M282 196 v-34 q0 -12 12 -12 q12 0 12 12 v34 z" fill="#5b3420" />
      <circle cx="294" cy="106" r="9" fill="#ffe08a" />
      {/* the tree */}
      <path d="M62 196 q8 -50 -2 -92 h16 q-6 44 6 92 z" fill="#4d3527" />
      <g fill="#2f5a45"><circle cx="66" cy="72" r="42" /><circle cx="28" cy="92" r="28" /><circle cx="106" cy="92" r="30" /></g>
      {/* the back of the bench */}
      <g fill="#7a4a2c"><rect x="84" y="150" width="192" height="9" rx="3" /><rect x="84" y="166" width="192" height="9" rx="3" /></g>
    </>
  );
}

export function SquareFront() {
  return (
    <>
      <rect y="200" width="360" height="20" fill="#4a5470" />
      <rect x="76" y="188" width="208" height="10" rx="3" fill="#8a5735" />
      <g fill="#3a4159"><rect x="92" y="198" width="8" height="16" /><rect x="260" y="198" width="8" height="16" /></g>
    </>
  );
}

export function KitchenBack({ day = false }: { day?: boolean }) {
  return (
    <>
      <rect width="360" height="220" fill="#e8b36b" />
      <g fill="#f6e3c0">
        {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 12) * 30 + 2} y={96 + Math.floor(i / 12) * 26} width="26" height="22" rx="1" />)}
      </g>
      <g fill="#2f8f89">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${(i * 2 % 24) * 15 + 15} ${100 + (i % 2) * 26} l6 7 l-6 7 l-6 -7 z`} />)}
      </g>
      {/* shelf with pots */}
      <rect x="18" y="66" width="120" height="6" fill="#7a4a2c" />
      <path d="M28 46 h26 v14 q0 6 -6 6 h-14 q-6 0 -6 -6 z" fill="#b8552f" />
      <path d="M66 52 h20 v9 q0 5 -5 5 h-10 q-5 0 -5 -5 z" fill="#3f6d8c" />
      <path d="M100 40 h22 v20 q0 6 -5 6 h-12 q-5 0 -5 -6 z" fill="#4f7f3b" />
      {/* window */}
      <rect x="270" y="28" width="66" height="54" rx="3" fill="#7a4a2c" />
      <rect x="275" y="33" width="56" height="44" fill={day ? '#bfe3ea' : '#2b3f63'} />
      <circle cx="315" cy="46" r="7" fill={day ? '#f7d774' : '#f7eecb'} />
      {!day && <g fill="#fff"><circle cx="288" cy="44" r="1.2" /><circle cx="296" cy="60" r="1.2" /></g>}
      <path d="M303 33 v44 M275 56 h56" stroke="#7a4a2c" stroke-width="3" />
      {/* lamp */}
      <path d="M186 0 v26" stroke="#5b3420" stroke-width="2" />
      <path d="M168 40 Q170 24 186 24 Q202 24 204 40 z" fill="#d9543f" />
      <circle cx="186" cy="42" r="5" fill="#fff3c4" />
    </>
  );
}

export function KitchenFront() {
  return (
    <>
      <rect y="194" width="360" height="26" fill="#5d6468" />
      <rect y="190" width="360" height="6" fill="#838b8f" />
      <g transform="translate(26 164)">
        <path d="M0 6 h46 v16 q0 8 -8 8 h-30 q-8 0 -8 -8 z" fill="#c4532f" />
        <rect x="-4" y="2" width="54" height="6" rx="3" fill="#e07b4c" />
        <path d="M14 -4 q-5 -6 0 -12 M30 -4 q-5 -6 0 -12" stroke="#fff" stroke-opacity="0.7" stroke-width="2.4" fill="none" stroke-linecap="round" />
      </g>
    </>
  );
}

/** No lamp: only what the window lets in. */
export function LightsOut() {
  return <path d="M0 0 H360 V220 H0 z M275 33 v44 h56 v-44 z" fill="#101a30" fill-opacity="0.8" fill-rule="evenodd" />;
}

export function DoorBack({ number }: { number?: string | undefined }) {
  return (
    <>
      <rect width="360" height="220" fill="#d98b6a" />
      <path d="M0 150 h360 v70 h-360 z" fill="#b86c4e" />
      <rect x="96" y="14" width="168" height="206" rx="4" fill="#f4ecdd" />
      <rect x="106" y="24" width="148" height="196" fill="#4a3327" />
      <path d="M106 24 l-52 14 v182 h52 z" fill="#2f8f89" />
      <path d="M64 58 l32 -8 v52 l-32 6 z M64 126 l32 -4 v70 l-32 4 z" fill="none" stroke="#1f6d68" stroke-width="3" />
      <rect x="286" y="62" width="48" height="34" rx="4" fill="#f8ead0" stroke="#3f6d8c" stroke-width="4" />
      {number && <text x="310" y="87" text-anchor="middle" font-size="22" font-weight="700" fill="#2b4a63">{number}</text>}
    </>
  );
}

/** The step in front of the door, drawn after the person. */
export function DoorFront() {
  return <><rect x="84" y="194" width="192" height="12" rx="2" fill="#cdbfa6" /><rect y="206" width="360" height="14" fill="#a79f94" /></>;
}

const BAYS = [1, 2, 3];

/** The bus terminal in the afternoon: a hall, three gates, a bus behind the glass. */
export function TerminalBack() {
  return (
    <>
      <rect width="360" height="220" fill="#dfe6e4" />
      <path d="M0 0 h360 v34 h-360 z" fill="#3f6d8c" />
      <path d="M0 34 h360 v5 h-360 z" fill="#e0a526" />
      <rect x="14" y="58" width="332" height="104" fill="#f7dfae" />
      <path d="M14 128 Q80 96 150 124 Q240 88 346 126 V162 H14 z" fill="#c9a86a" />
      {/* the bus outside */}
      <rect x="36" y="84" width="176" height="66" rx="9" fill="#d9543f" />
      <rect x="36" y="124" width="176" height="7" fill="#f8ead0" />
      <g fill="#bfe3ea"><rect x="46" y="92" width="28" height="24" rx="3" /><rect x="80" y="92" width="28" height="24" rx="3" /><rect x="114" y="92" width="28" height="24" rx="3" /><rect x="148" y="92" width="28" height="24" rx="3" /><rect x="184" y="92" width="22" height="34" rx="3" /></g>
      <g fill="#2b211d"><circle cx="72" cy="152" r="11" /><circle cx="176" cy="152" r="11" /></g>
      <g fill="#a79f94"><circle cx="72" cy="152" r="4" /><circle cx="176" cy="152" r="4" /></g>
      <path d="M14 58 h332 M125 58 v104 M236 58 v104" stroke="#8a969b" stroke-width="5" />
      {BAYS.map((n) => (
        <g key={n}>
          <rect x={n * 111 - 62} y="8" width="28" height="20" rx="3" fill="#f8ead0" />
          <text x={n * 111 - 48} y="24" text-anchor="middle" font-size="16" font-weight="700" fill="#2b4a63">{n}</text>
        </g>
      ))}
      <rect y="162" width="360" height="58" fill="#b9c2c0" />
    </>
  );
}

/** Two bags on the floor, drawn after the people. */
export function TerminalFront() {
  return (
    <>
      <rect y="198" width="360" height="22" fill="#9aa5a3" />
      <g transform="translate(14 160)">
        <rect x="0" y="12" width="40" height="38" rx="5" fill="#2f8f89" />
        <path d="M12 12 v-8 h16 v8" fill="none" stroke="#1f6d68" stroke-width="4" />
        <rect x="46" y="22" width="30" height="28" rx="5" fill="#8d2f4f" />
        <path d="M54 22 v-6 h14 v6" fill="none" stroke="#6b213b" stroke-width="4" />
      </g>
    </>
  );
}

const DOORS = [1, 2, 3, 4];

/** The hallway above the fonda: four numbered doors. */
export function HallwayBack() {
  return (
    <>
      <rect width="360" height="220" fill="#f3cf9a" />
      <rect y="150" width="360" height="70" fill="#b86c4e" />
      <path d="M0 150 h360" stroke="#f8ead0" stroke-width="6" />
      {DOORS.map((n) => (
        <g key={n} transform={`translate(${n * 88 - 74} 44)`}>
          <rect x="-4" y="-4" width="66" height="114" fill="#f8ead0" />
          <rect width="58" height="110" fill="#7a4a2c" />
          <path d="M9 40 h40 v24 h-40 z M9 74 h40 v26 h-40 z" fill="none" stroke="#5b3420" stroke-width="2.5" />
          <circle cx="50" cy="70" r="2.8" fill="#e3b341" />
          <circle cx="29" cy="20" r="12" fill="#f8ead0" />
          <text x="29" y="26" text-anchor="middle" font-size="17" font-weight="700" fill="#5b3420">{n}</text>
        </g>
      ))}
      <path d="M180 0 v14" stroke="#5b3420" stroke-width="2" />
      <path d="M166 26 Q168 14 180 14 Q192 14 194 26 z" fill="#2f8f89" />
    </>
  );
}

/** Room two at night: a bed, a lamp, a small window. */
export function RoomBack() {
  return (
    <>
      <rect width="360" height="220" fill="#7f6f8f" />
      <rect y="156" width="360" height="64" fill="#5b3420" />
      <rect x="22" y="30" width="74" height="66" rx="3" fill="#5b3420" />
      <rect x="28" y="36" width="62" height="54" fill="#24365a" />
      <circle cx="74" cy="50" r="7" fill="#f7eecb" />
      <path d="M59 36 v54 M28 63 h62" stroke="#5b3420" stroke-width="3" />
      <rect x="250" y="20" width="92" height="140" fill="#f8ead0" />
      <rect x="256" y="26" width="80" height="134" fill="#8a5735" />
      <circle cx="266" cy="98" r="3.4" fill="#e3b341" />
      <circle cx="140" cy="86" r="46" fill="#ffe08a" fill-opacity="0.28" />
      <path d="M126 92 l6 -20 h16 l6 20 z" fill="#ffe08a" />
      <path d="M140 92 v24" stroke="#e3b341" stroke-width="4" />
      <rect x="118" y="116" width="44" height="42" fill="#7a4a2c" />
    </>
  );
}

export function RoomFront() {
  return (
    <>
      <rect y="196" width="360" height="24" fill="#4a2a1a" />
      <path d="M-6 178 q0 -12 14 -12 h96 q12 0 12 14 v26 h-122 z" fill="#d9543f" />
      <path d="M-6 172 h34 q8 0 8 9 v8 h-42 z" fill="#fff6e6" />
      <path d="M44 166 v40 M74 166 v40" stroke="#e0a526" stroke-width="5" />
    </>
  );
}

/** The house across the street with one window, where the man stands. After sunset it is the one lit window, until he puts out the light. */
export function WindowBack({ night, lit }: { night: boolean; lit: boolean }) {
  return (
    <>
      <rect width="360" height="220" fill={night ? '#24365a' : '#bfe3ea'} />
      <path d="M20 28 h320 v170 h-320 z" fill={night ? '#6a4a55' : '#d98b6a'} />
      <path d="M12 20 h336 v12 h-336 z" fill={night ? '#4c3541' : '#b86c4e'} />
      <text x="180" y="50" text-anchor="middle" font-size="15" font-weight="700" fill="#f8ead0">{t('scene.signs.rival')}</text>
      <rect x="102" y="60" width="156" height="128" fill="#5b3420" />
      <rect x="110" y="68" width="140" height="116" fill={!night ? '#e9d3a6' : lit ? '#ffe08a' : '#1a2540'} />
      <g fill={night ? '#3c2c3a' : '#8a4f2b'}><rect x="38" y="80" width="44" height="60" /><rect x="278" y="80" width="44" height="60" /></g>
      {night && <g fill="#fff"><circle cx="8" cy="60" r="1.4" /><circle cx="352" cy="90" r="1.4" /></g>}
    </>
  );
}

export function WindowFront() {
  return (
    <>
      <path d="M180 68 v116" stroke="#5b3420" stroke-width="4" stroke-opacity="0.55" />
      <rect x="92" y="180" width="176" height="12" fill="#f8ead0" />
      <rect y="192" width="360" height="28" fill="#a79f94" />
    </>
  );
}

/** A small café: a menu board, a shelf of cups, a coffee machine on the back counter, two lamps. */
export function CafeBack() {
  return (
    <>
      <rect width="360" height="220" fill="#cfe0c8" />
      <rect y="132" width="360" height="88" fill="#6f8f6a" />
      <path d="M0 132 h360" stroke="#f8ead0" stroke-width="5" />
      {/* the menu board */}
      <rect x="20" y="24" width="108" height="74" rx="3" fill="#7a4a2c" />
      <rect x="26" y="30" width="96" height="62" fill="#2e3b36" />
      <g stroke="#f8ead0" stroke-width="2.4" stroke-linecap="round">
        <path d="M36 44 h44 M36 58 h56 M36 72 h36" />
        <path d="M100 44 h12 M100 58 h12 M100 72 h12" stroke-opacity="0.7" />
      </g>
      {/* the shelf of cups */}
      <rect x="226" y="62" width="116" height="6" fill="#7a4a2c" />
      <g fill="#f8ead0">
        {[236, 262, 288, 314].map((x) => <path key={x} d={`M${x} 46 h16 v10 q0 6 -6 6 h-4 q-6 0 -6 -6 z`} />)}
      </g>
      <g fill="none" stroke="#f8ead0" stroke-width="2.4">
        {[252, 278, 304, 330].map((x) => <path key={x} d={`M${x} 49 q6 0 6 5 q0 5 -6 5`} />)}
      </g>
      {/* the coffee machine */}
      <rect x="236" y="88" width="78" height="44" rx="4" fill="#b9c2c0" />
      <rect x="244" y="96" width="62" height="12" rx="2" fill="#5d6468" />
      <path d="M258 108 v10 h10 v-10 M284 108 v10 h10 v-10" fill="none" stroke="#5d6468" stroke-width="3" />
      <circle cx="322" cy="100" r="5" fill="#d9543f" />
      {/* lamps */}
      <path d="M160 0 v20 M200 0 v30" stroke="#5b3420" stroke-width="2" />
      <path d="M146 34 Q148 20 160 20 Q172 20 174 34 z M186 44 Q188 30 200 30 Q212 30 214 44 z" fill="#e0a526" />
      <g fill="#fff3c4"><circle cx="160" cy="36" r="4" /><circle cx="200" cy="46" r="4" /></g>
    </>
  );
}

/** The counter in front, with a cup and a plate of bread. */
export function CafeFront() {
  return (
    <>
      <rect y="192" width="360" height="28" fill="#7a4a2c" />
      <rect y="188" width="360" height="6" fill="#a3683e" />
      <g transform="translate(24 166)">
        <path d="M0 6 h24 v10 q0 8 -8 8 h-8 q-8 0 -8 -8 z" fill="#f8ead0" />
        <path d="M24 9 q8 0 8 6 q0 6 -8 6" fill="none" stroke="#f8ead0" stroke-width="3" />
        <path d="M7 0 q-4 -5 0 -10 M16 0 q-4 -5 0 -10" stroke="#fff" stroke-opacity="0.7" stroke-width="2.2" fill="none" stroke-linecap="round" />
      </g>
      <g transform="translate(296 174)">
        <ellipse cx="18" cy="16" rx="24" ry="5" fill="#f8ead0" />
        <path d="M2 14 q0 -14 16 -14 q16 0 16 14 z" fill="#d9a05b" />
        <path d="M8 8 q10 -6 20 0" fill="none" stroke="#f3d9a4" stroke-width="2.4" />
      </g>
    </>
  );
}

const SHELF_COLOURS = ['#d9543f', '#e0a526', '#4f7f3b', '#3f6d8c', '#8d2f4f', '#2f8f89'];

/** An aisle of the supermarket: three shelves of boxes and bottles, a sign above. */
export function SuperBack() {
  return (
    <>
      <rect width="360" height="220" fill="#eef1ee" />
      <rect width="360" height="26" fill="#d9543f" />
      <path d="M0 26 h360 v4 h-360 z" fill="#f8ead0" />
      <g fill="#f8ead0"><rect x="150" y="6" width="60" height="14" rx="3" /></g>
      <path d="M160 13 h40" stroke="#d9543f" stroke-width="3" stroke-linecap="round" />
      {[40, 88, 136].map((y, row) => (
        <g key={y}>
          <rect x="10" y={y + 36} width="340" height="7" fill="#9aa5a3" />
          {Array.from({ length: 14 }, (_, i) => {
            const tall = (i + row) % 3 === 0;
            return (
              <rect
                key={i} x={16 + i * 24} y={y + (tall ? 2 : 12)} width={tall ? 14 : 20} height={tall ? 34 : 24} rx={tall ? 5 : 2}
                fill={SHELF_COLOURS[(i * 2 + row * 3) % SHELF_COLOURS.length]}
              />
            );
          })}
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={18 + i * 24} y={y + 20} width="10" height="6" fill="#f8ead0" fill-opacity="0.75" />)}
        </g>
      ))}
      <rect y="186" width="360" height="34" fill="#c9d1cf" />
      <path d="M0 186 h360" stroke="#9aa5a3" stroke-width="3" />
    </>
  );
}

/** A basket on the floor, drawn after the people. */
export function SuperFront() {
  return (
    <>
      <rect y="200" width="360" height="20" fill="#b9c2c0" />
      <g transform="translate(18 164)">
        <path d="M0 14 h56 l-6 30 h-44 z" fill="#d9543f" />
        <path d="M6 22 h44 M8 32 h40" stroke="#b33f2d" stroke-width="2.4" />
        <path d="M10 14 q18 -22 36 0" fill="none" stroke="#5d6468" stroke-width="4" />
        <circle cx="18" cy="10" r="7" fill="#e0a526" /><circle cx="34" cy="8" r="7" fill="#4f7f3b" />
      </g>
    </>
  );
}

const AWNINGS = [{ x: 6, a: '#d9543f' }, { x: 126, a: '#2f8f89' }, { x: 246, a: '#e0a526' }];

/** The market: three stalls under striped awnings, a string of paper flags above. */
export function MarketBack() {
  return (
    <>
      <rect width="360" height="220" fill="#bfe3ea" />
      <rect y="56" width="360" height="140" fill="#e9c9a0" />
      <path d="M0 18 Q180 46 360 16" stroke="#5b4a40" stroke-width="1.4" fill="none" />
      {[24, 72, 120, 168, 216, 264, 312].map((x, i) => (
        <path key={x} d={`M${x} ${22 + Math.round(8 * Math.sin((x / 360) * Math.PI))} h22 l-11 16 z`} fill={SHELF_COLOURS[i % SHELF_COLOURS.length]} />
      ))}
      {AWNINGS.map(({ x, a }) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M6 96 v100 M102 96 v100" stroke="#7a4a2c" stroke-width="5" />
          <path d="M0 62 h108 l6 30 h-120 z" fill={a} />
          <path d="M18 62 l-3 30 h18 l-1 -30 z M48 62 v30 h18 v-30 z M78 62 l1 30 h18 l-3 -30 z" fill="#f8ead0" />
          <path d="M-6 92 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0" fill="none" stroke={a} stroke-width="4" />
          <rect x="0" y="150" width="108" height="46" fill="#a3683e" />
          <path d="M0 150 h108" stroke="#7a4a2c" stroke-width="4" />
        </g>
      ))}
      {/* fruit on the stalls */}
      <g fill="#d9543f"><circle cx="30" cy="144" r="7" /><circle cx="46" cy="142" r="7" /><circle cx="62" cy="144" r="7" /><circle cx="38" cy="134" r="7" /><circle cx="54" cy="134" r="7" /></g>
      <g fill="#e0a526"><circle cx="78" cy="144" r="6" /><circle cx="92" cy="144" r="6" /><circle cx="85" cy="135" r="6" /></g>
      <g fill="#4f7f3b"><ellipse cx="156" cy="142" rx="12" ry="9" /><ellipse cx="184" cy="142" rx="12" ry="9" /><ellipse cx="212" cy="142" rx="12" ry="9" /></g>
      <g fill="#e07b4c"><path d="M266 148 l6 -22 l6 22 z M284 148 l6 -22 l6 22 z M302 148 l6 -22 l6 22 z M320 148 l6 -22 l6 22 z" /></g>
    </>
  );
}

/** The ground and two crates on it, drawn after the people. */
export function MarketFront() {
  return (
    <>
      <rect y="194" width="360" height="26" fill="#a79f94" />
      <path d="M0 194 h360" stroke="#857d73" stroke-width="3" />
      <g transform="translate(10 170)">
        <rect x="0" y="12" width="58" height="32" fill="#b98a55" />
        <path d="M0 22 h58 M0 33 h58" stroke="#8a5f33" stroke-width="2.4" />
        <g fill="#e0a526"><circle cx="12" cy="10" r="7" /><circle cx="28" cy="8" r="7" /><circle cx="44" cy="10" r="7" /></g>
      </g>
      <g transform="translate(294 174)">
        <rect x="0" y="10" width="56" height="30" fill="#b98a55" />
        <path d="M0 20 h56 M0 30 h56" stroke="#8a5f33" stroke-width="2.4" />
        <g fill="#4f7f3b"><ellipse cx="14" cy="8" rx="10" ry="7" /><ellipse cx="38" cy="8" rx="10" ry="7" /></g>
      </g>
    </>
  );
}

/** The bus stop: the street by day, a shelter with a bench, a sign with a bus on it. */
export function BusStopBack() {
  return (
    <>
      <rect width="360" height="220" fill="#bfe3ea" />
      <circle cx="46" cy="34" r="15" fill="#f7d774" />
      <path d="M0 78 Q70 50 140 74 Q220 40 300 70 Q340 58 360 68 V130 H0 z" fill="#9cc4a4" />
      <rect y="70" width="96" height="126" fill="#e9c46a" />
      <rect x="264" y="60" width="96" height="136" fill="#e59d77" />
      <g fill="#7a4a2c"><rect x="18" y="96" width="26" height="34" /><rect x="58" y="96" width="26" height="34" /><rect x="286" y="90" width="26" height="34" /><rect x="324" y="90" width="26" height="34" /></g>
      <g fill="#ffe9a8"><rect x="22" y="100" width="18" height="26" /><rect x="62" y="100" width="18" height="26" /><rect x="290" y="94" width="18" height="26" /><rect x="328" y="94" width="18" height="26" /></g>
      {/* the shelter */}
      <path d="M100 72 h170 l10 12 h-190 z" fill="#3f6d8c" />
      <path d="M104 84 v112 M266 84 v112" stroke="#7fa3bd" stroke-width="4" />
      <rect x="107" y="90" width="156" height="76" fill="#dff1f4" fill-opacity="0.7" />
      {/* the bench, behind whoever waits */}
      <rect x="116" y="170" width="138" height="8" rx="3" fill="#8a5735" />
      <g fill="#5d6468"><rect x="126" y="178" width="6" height="18" /><rect x="238" y="178" width="6" height="18" /></g>
      {/* the sign */}
      <path d="M318 196 v-104" stroke="#5d6468" stroke-width="5" />
      <rect x="296" y="60" width="44" height="40" rx="6" fill="#2f6fa8" />
      <rect x="304" y="68" width="28" height="18" rx="4" fill="#f8ead0" />
      <path d="M304 78 h28" stroke="#2f6fa8" stroke-width="2" />
      <g fill="#f8ead0"><circle cx="310" cy="91" r="3" /><circle cx="326" cy="91" r="3" /></g>
    </>
  );
}

/** The pavement and the kerb, drawn after the people. */
export function BusStopFront() {
  return (
    <>
      <rect y="194" width="360" height="26" fill="#a79f94" />
      <rect y="204" width="360" height="16" fill="#8f877c" />
      <path d="M0 204 h360" stroke="#f7d774" stroke-width="3" stroke-dasharray="26 14" />
    </>
  );
}

/** A blue door in a wall, shut; nobody says where it leads. */
export function BlueDoorBack() {
  return (
    <>
      <rect width="360" height="220" fill="#f3cf9a" />
      <rect y="150" width="360" height="70" fill="#2f8f89" />
      <rect x="112" y="16" width="136" height="188" rx="3" fill="#f8ead0" />
      <rect x="120" y="24" width="120" height="180" fill="#2f6fa8" />
      <path d="M134 40 h36 v58 h-36 z M190 40 h36 v58 h-36 z M134 116 h36 v72 h-36 z M190 116 h36 v72 h-36 z" fill="none" stroke="#1f4f7c" stroke-width="4" />
      <circle cx="180" cy="110" r="5" fill="#e3b341" />
      <path d="M180 114 v8" stroke="#1b2d3d" stroke-width="3" />
    </>
  );
}
