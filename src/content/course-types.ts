/**
 * Types for content/course.json, mirroring the skill's schemas/course.schema.json by hand.
 * The content-hash gate guarantees the file passed the validator, so the loader only checks `schema === 1`.
 */

/** `^L[0-3]-U[0-9]{2}$` */
export type UnitId = string;

export type Level = 'Pre-A1' | 'A1' | 'A2' | 'B1';

export type Variant = 'es-MX' | 'es-419' | 'es-ES' | 'rioplatense' | 'caribe' | 'andino' | 'centroamerica';

export interface Provenance {
  source_id: string;
  source_url: string;
  creator: string;
  license: string;
  /** `YYYY-MM-DD` */
  retrieved: string;
  dump_sha256: string;
  modified: 'yes' | 'no';
  change_note?: string;
}

export interface Stage {
  /** `L0`, `A1.1`, `A1.2`, `A2.1`, `A2.2`, `A2+`, `B1.1` or `B1.2` */
  id: string;
  level: Level;
  /** `M0` to `M7` */
  milestone: string;
  title_en: string;
  units: UnitId[];
  /** Unit id whose check closes the stage */
  checkpoint?: UnitId;
}

export interface CastMember {
  /** `^[a-z][a-z0-9_]*$` */
  id: string;
  name: string;
  role_en: string;
  register_with_learner: 'tu' | 'usted' | 'none';
  voice: string;
  main: boolean;
  variant?: Variant;
  /** Register this character uses with other cast members, by cast id */
  register_with?: Record<string, 'tu' | 'usted'>;
  /** First unit whose episode introduces the character */
  first_unit?: UnitId;
  /** A walk-on that any unit may use from L0 */
  extra?: boolean;
}

export interface Voice {
  /** `^v-[a-z0-9-]+$` */
  id: string;
  engine: 'kokoro-82m' | 'supertonic-2' | 'qwen3-tts' | 'piper' | 'human';
  /** Base voice id to weight, weights sum to 1 */
  recipe: Record<string, number>;
  speed?: number;
  sex: 'f' | 'm' | 'x';
  age?: 'young' | 'adult' | 'older';
  variant?: Variant;
  status: 'audit_pending' | 'audited' | 'rejected';
  audit?: Record<string, unknown>;
}

export interface Setting {
  id: string;
  name_es: string;
  image?: string;
}

/** Outside-input link shown as a plain anchor (decision S12) */
/** A step toward a preset moment: a can-do of a unit, built or later in the course (S27). */
export interface MomentStep {
  unit: UnitId;
  /** `cd.<UNIT>.<n>` */
  cando: string;
  text_en: string;
}

/** A preset moment (MOT-24, S27): an everyday scene and the can-dos that lead there, in course order. */
export interface Moment {
  /** `m.<slug>` */
  id: string;
  text_en: string;
  /** 2 to 6 */
  steps: MomentStep[];
}

export interface Link {
  id: string;
  /** `^https://` */
  url: string;
  title: string;
  level: Level;
  kind?: 'video' | 'podcast' | 'reading' | 'other';
}

/** S42: getting around; shops and paying; eating and drinking out; health and getting help. */
export type ErrandFamily = 'transport' | 'shops' | 'food' | 'help';

/** S42: the errand steps of the course. Without the block no unit has to hold one. */
export interface Errands {
  /** First unit that holds an errand step; every later unit does too */
  first_unit: UnitId;
  families: ErrandFamily[];
  /** Chunk ids of the core frames; a card word may fill the slot of one of them */
  frames: string[];
}

export interface Course {
  schema: 1;
  id: string;
  title: string;
  variety: 'es-MX';
  stages: Stage[];
  cast: CastMember[];
  voices: Voice[];
  settings: Setting[];
  proper_nouns: string[];
  provenance_default: Provenance;
  links?: Link[];
  errands?: Errands;
  moments?: Moment[];
}
