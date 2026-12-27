/**
 * The picture above the words of a scene: the place, and who is there with the mood of the moment. It says who
 * speaks and how they take it; the same is told in one line for a screen reader (`label`).
 */
import { FondaBack, FondaFront } from './Fonda';
import { PersonArt, type Mood, type Person } from './People';
import {
  BlueDoorBack, BusStopBack, BusStopFront, CafeBack, CafeFront, DoorBack, DoorFront, HallwayBack, KitchenBack, KitchenFront, LightsOut, MarketBack, MarketFront,
  NightFall, RoomBack, RoomFront, SquareBack, SquareFront, StreetBack, StreetFront, SuperBack, SuperFront, TerminalBack, TerminalFront, WindowBack, WindowFront,
} from './Places';
import type { Setting } from './places';

export interface OnStage {
  who: Person;
  mood?: Mood | undefined;
}

/** Left edge of each person's box, for one, two or three people. */
const SPOTS: Record<number, number[]> = { 1: [120], 2: [52, 188], 3: [8, 120, 232] };

export function Stage({ people, speaker, label, setting = 'fonda', door }: { people: readonly OnStage[]; speaker?: Person | undefined; label: string; setting?: Setting; door?: string | undefined }) {
  const spots = SPOTS[people.length] ?? [];
  return (
    <svg class="stage" viewBox="0 0 360 220" role="img" aria-label={label}>
      {setting === 'fonda' && <FondaBack />}
      {(setting === 'street' || setting === 'street_night') && <StreetBack />}
      {setting === 'street_night' && <NightFall />}
      {setting === 'square' && <SquareBack />}
      {setting.startsWith('kitchen') && <KitchenBack day={setting === 'kitchen_day'} />}
      {setting === 'door' && <DoorBack number={door} />}
      {setting === 'terminal' && <TerminalBack />}
      {setting === 'hallway' && <HallwayBack />}
      {setting === 'room' && <RoomBack />}
      {setting === 'blue_door' && <BlueDoorBack />}
      {setting === 'cafe' && <CafeBack />}
      {setting === 'super' && <SuperBack />}
      {setting === 'market' && <MarketBack />}
      {setting === 'bus_stop' && <BusStopBack />}
      {setting.startsWith('window') && <WindowBack night={setting !== 'window'} lit={setting === 'window_night'} />}
      {people.map((p, i) => (
        <g key={p.who} transform={`translate(${spots[i] ?? 0} 50)`} opacity={speaker && speaker !== p.who ? 0.82 : 1}>
          <PersonArt who={p.who} mood={p.mood} talking={speaker === p.who} />
        </g>
      ))}
      {setting === 'fonda' && <FondaFront />}
      {(setting === 'street' || setting === 'street_night') && <StreetFront />}
      {setting === 'square' && <SquareFront />}
      {setting.startsWith('kitchen') && <KitchenFront />}
      {setting === 'kitchen_dark' && <LightsOut />}
      {setting === 'door' && <DoorFront />}
      {setting === 'terminal' && <TerminalFront />}
      {setting === 'room' && <RoomFront />}
      {setting === 'cafe' && <CafeFront />}
      {setting === 'super' && <SuperFront />}
      {setting === 'market' && <MarketFront />}
      {setting === 'bus_stop' && <BusStopFront />}
      {setting.startsWith('window') && <WindowFront />}
    </svg>
  );
}
