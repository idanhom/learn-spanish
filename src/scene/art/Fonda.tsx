/** The dining room of the Fonda Lupita, 360 by 220: kitchen hatch, papel picado, the photo wall, the counter in front. */

const FLAGS = ['#d9543f', '#2c8a86', '#e0a526', '#8d2f4f', '#4f7f3b', '#d9543f', '#2c8a86', '#e0a526'];

function Flag({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 h34 v20 l-5.7 5 l-5.6 -5 l-5.7 5 l-5.7 -5 l-5.6 5 l-5.7 -5 z" fill={color} />
      <g fill="#f6dfb8">
        <circle cx="17" cy="10" r="3.4" />
        <circle cx="8" cy="8" r="1.7" />
        <circle cx="26" cy="8" r="1.7" />
        <circle cx="8" cy="15" r="1.3" />
        <circle cx="26" cy="15" r="1.3" />
      </g>
    </g>
  );
}

export function FondaBack() {
  return (
    <>
      <rect width="360" height="220" fill="#f3cf9a" />
      <rect y="118" width="360" height="102" fill="#2f8f89" />
      <rect y="114" width="360" height="6" fill="#f8ead0" />
      {/* the kitchen hatch */}
      <rect x="126" y="48" width="108" height="60" rx="3" fill="#7a4a2c" />
      <rect x="132" y="54" width="96" height="48" fill="#5b3420" />
      <path d="M132 92 h96 v10 h-96 z" fill="#9a6238" />
      <g>
        <path d="M146 78 h26 v10 q0 5 -5 5 h-16 q-5 0 -5 -5 z" fill="#c4532f" />
        <rect x="143" y="75" width="32" height="4" rx="2" fill="#e07b4c" />
        <path d="M190 82 h22 v7 q0 4 -4 4 h-14 q-4 0 -4 -4 z" fill="#3f6d8c" />
        <path d="M154 70 q-4 -5 0 -9 M164 70 q-4 -5 0 -9" stroke="#fff" stroke-opacity="0.5" stroke-width="2" fill="none" stroke-linecap="round" />
        <path d="M186 54 v9 M200 54 v12 M214 54 v8" stroke="#d8b48a" stroke-width="2" />
        <circle cx="186" cy="67" r="4.5" fill="#d8b48a" />
        <circle cx="200" cy="70" r="5" fill="#d8b48a" />
        <circle cx="214" cy="66" r="4" fill="#d8b48a" />
      </g>
      {/* family photos */}
      <g>
        <rect x="24" y="52" width="30" height="24" fill="#6b3d22" />
        <rect x="27" y="55" width="24" height="18" fill="#ead9bd" />
        <circle cx="35" cy="63" r="3.4" fill="#8a5a3c" />
        <circle cx="43" cy="63" r="3.4" fill="#8a5a3c" />
        <path d="M30 73 q5 -8 10 0 M38 73 q5 -8 10 0" fill="#7f8f86" />
        <rect x="64" y="58" width="22" height="28" fill="#6b3d22" />
        <rect x="67" y="61" width="16" height="22" fill="#ead9bd" />
        <circle cx="75" cy="69" r="3.6" fill="#8a5a3c" />
        <path d="M69 83 q6 -11 12 0 z" fill="#a34a5e" />
      </g>
      {/* window */}
      <rect x="274" y="48" width="62" height="56" rx="3" fill="#8b5a35" />
      <rect x="279" y="53" width="52" height="46" fill="#bfe3ea" />
      <path d="M279 86 h16 v-14 h14 v8 h22 v19 h-52 z" fill="#e59d77" />
      <path d="M305 53 v46 M279 76 h52" stroke="#8b5a35" stroke-width="3" />
      {/* papel picado */}
      <path d="M0 12 Q180 34 360 12" stroke="#7a4a2c" stroke-width="1.4" fill="none" />
      {FLAGS.map((c, i) => {
        const x = 12 + i * 43;
        const u = (x + 17) / 360;
        return <Flag key={i} x={x} y={12 + 44 * u * (1 - u)} color={c} />;
      })}
    </>
  );
}

/** The counter the people stand behind, drawn after them. */
export function FondaFront() {
  return (
    <>
      <rect y="196" width="360" height="24" fill="#8a4f2b" />
      <rect y="192" width="360" height="7" fill="#b87443" />
      <g transform="translate(24 176)">
        <path d="M0 2 h18 v10 q0 5 -5 5 h-8 q-5 0 -5 -5 z" fill="#fff6e6" />
        <path d="M18 5 q7 0 6 4 q-1 4 -7 3" fill="none" stroke="#fff6e6" stroke-width="2.4" />
        <path d="M0 7 h18" stroke="#2c8a86" stroke-width="2.4" />
      </g>
    </>
  );
}
