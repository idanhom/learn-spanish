/**
 * The picture above the words of a scene: the place, and who is there with the mood of the moment. It says who
 * speaks and how they take it; the same is told in one line for a screen reader (`label`).
 */
import { FondaBack, FondaFront } from './Fonda';
import { PersonArt, type Mood, type Person } from './People';

export interface OnStage {
  who: Person;
  mood?: Mood | undefined;
}

/** Left edge of each person's box, for one, two or three people. */
const SPOTS: Record<number, number[]> = { 1: [120], 2: [52, 188], 3: [8, 120, 232] };

export function Stage({ people, speaker, label }: { people: readonly OnStage[]; speaker?: Person | undefined; label: string }) {
  const spots = SPOTS[people.length] ?? [];
  return (
    <svg class="stage" viewBox="0 0 360 220" role="img" aria-label={label}>
      <FondaBack />
      {people.map((p, i) => (
        <g key={p.who} transform={`translate(${spots[i] ?? 0} 50)`} opacity={speaker && speaker !== p.who ? 0.82 : 1}>
          <PersonArt who={p.who} mood={p.mood} talking={speaker === p.who} />
        </g>
      ))}
      <FondaFront />
    </svg>
  );
}
