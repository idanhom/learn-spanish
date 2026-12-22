/**
 * The map of the colonia, 360 by 220, from above. The places a beat offers carry a number and can be tapped; the same
 * places are named buttons under the map, so nothing here needs a mouse or eyes.
 */
import { MAP_PLACES, type MapPlace } from './places';

function House({ x, y, wall, roof }: { x: number; y: number; wall: string; roof: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-15" y="-8" width="30" height="22" fill={wall} />
      <path d="M-19 -8 L0 -24 L19 -8 z" fill={roof} />
      <rect x="-4" y="2" width="8" height="12" fill="#6b3d22" />
    </g>
  );
}

const CORNER: Record<string, [number, number]> = { fonda: [-22, -30], blue_house: [20, -30], shop_house: [22, -28], school_house: [22, -28], church: [28, -34], university: [-34, -26] };

export function ColoniaMap({ offered, onGo, label }: { offered: readonly MapPlace[]; onGo: (p: MapPlace) => void; label: string }) {
  return (
    <svg class="stage map" viewBox="0 0 360 220" role="img" aria-label={label}>
      <rect width="360" height="220" fill="#cfe0b4" />
      <g stroke="#f4ecdd" stroke-width="26" fill="none" stroke-linecap="square">
        <path d="M0 100 H360" /><path d="M0 190 H360" /><path d="M250 0 V220" />
      </g>
      <g stroke="#d8cdb8" stroke-width="1.6" stroke-dasharray="7 7" fill="none">
        <path d="M0 100 H360" /><path d="M0 190 H360" /><path d="M250 0 V220" />
      </g>
      <g fill="#7fae68"><circle cx="24" cy="150" r="9" /><circle cx="180" cy="152" r="11" /><circle cx="196" cy="142" r="8" /><circle cx="24" cy="44" r="10" /><circle cx="342" cy="142" r="8" /></g>
      {/* the fonda and the blue house next door */}
      <House {...MAP_PLACES.fonda} wall="#f3cf9a" roof="#d9543f" />
      <path d="M52 145 h36" stroke="#2f8f89" stroke-width="4" />
      <House {...MAP_PLACES.blue_house} wall="#4d8fc0" roof="#2f5f86" />
      {/* the school and the house beside it */}
      <House {...MAP_PLACES.school_house} wall="#e59d77" roof="#8d2f4f" />
      <g transform="translate(120 58)"><rect x="-20" y="-12" width="42" height="30" fill="#f8ead0" /><path d="M-20 -12 h42 v-5 h-42 z" fill="#8a4f2b" /><path d="M1 -17 v-16 h14 v8 h-14" fill="#4f7f3b" stroke="#5b4a40" /><g fill="#6fa3bd"><rect x="-14" y="-5" width="8" height="8" /><rect x="8" y="-5" width="8" height="8" /></g></g>
      {/* the shop and the house beside it */}
      <g transform="translate(168 62)"><rect x="-18" y="-10" width="36" height="24" fill="#fff6e6" /><path d="M-20 -18 h40 l-4 12 h-32 z" fill="#d9543f" /><path d="M-10 -18 v12 M2 -18 v12 M12 -18 v12" stroke="#fff" stroke-width="4" /><rect x="-12" y="0" width="10" height="9" fill="#6fa3bd" /><rect x="4" y="0" width="9" height="14" fill="#6b3d22" /></g>
      <House {...MAP_PLACES.shop_house} wall="#e9c46a" roof="#4f7f3b" />
      {/* the church */}
      <g transform="translate(292 150)"><rect x="-20" y="-8" width="40" height="24" fill="#f8ead0" /><rect x="-20" y="-26" width="12" height="18" fill="#f0dcb6" /><path d="M-22 -26 L-14 -38 L-6 -26 z" fill="#b8552f" /><path d="M-14 -46 v8 M-17 -43 h6" stroke="#5b4a40" stroke-width="2" /><path d="M-4 -8 Q8 -26 20 -8 z" fill="#2f8f89" /><path d="M2 16 v-10 q5 -7 10 0 v10 z" fill="#6b3d22" /></g>
      {/* the university, on the way downtown */}
      <g transform="translate(316 44)"><path d="M-26 -8 L0 -24 L26 -8 z" fill="#b9a27c" /><rect x="-24" y="-8" width="48" height="26" fill="#f4ecdd" /><path d="M-16 -6 v22 M-6 -6 v22 M6 -6 v22 M16 -6 v22" stroke="#b9a27c" stroke-width="4" /></g>
      {offered.map((p, i) => {
        const { x, y } = MAP_PLACES[p];
        const [dx, dy] = CORNER[p] ?? [20, -28];
        return (
          <g key={p} class="map-place" onClick={() => onGo(p)}>
            <circle cx={x} cy={y - 4} r="30" fill="#1f5fae" fill-opacity="0.12" stroke="#1f5fae" stroke-width="2" stroke-dasharray="4 3" />
            <circle cx={x + dx} cy={y + dy + 6} r="10" fill="#1f5fae" />
            <text x={x + dx} y={y + dy + 10.5} text-anchor="middle" font-size="13" font-weight="700" fill="#fff">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}
