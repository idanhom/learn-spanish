/** The other settings of the scenes, 360 by 220: the street by day and at night, the church square, the kitchen, a neighbour's door. */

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

export function KitchenBack() {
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
      {/* night window */}
      <rect x="270" y="28" width="66" height="54" rx="3" fill="#7a4a2c" />
      <rect x="275" y="33" width="56" height="44" fill="#2b3f63" />
      <circle cx="315" cy="46" r="7" fill="#f7eecb" />
      <circle cx="288" cy="44" r="1.2" fill="#fff" /><circle cx="296" cy="60" r="1.2" fill="#fff" />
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
