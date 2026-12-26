// What a monster is, and what every kind of monster has to say about itself.

import type { Rng } from "../../../rng";
import type { Ground } from "../map";
import type { Emit, Spot, Stance, World3dState } from "../types";

/** Each has its rules listed in kinds.ts and its look in view/foes/. */
export type FoeKind = "slime" | "thornling" | "dokka" | "slimeKing" | "scorpion" | "cactling" | "sandSlime" | "cobra";

/** What a monster is busy with. Each kind uses the ones it needs. */
export type Mood = "walk" | "hop" | "wind" | "charge" | "rest" | "enter" | "spit" | "again" | "rear" | "bite" | "back" | "dizzy";

/** What it was seen to do. */
export type FoeDeed = "winds" | "charges" | "bonks" | "spits" | "jumps" | "lands" | "digs" | "hisses" | "strikes";

/** Every kind has the same fields, and its own file says how it uses them. */
export interface Foe extends Stance {
  readonly id: number;
  readonly kind: FoeKind;
  /** How many more hits it takes. */
  readonly hits: number;
  /** Seconds left of looking hurt. */
  readonly hurt: number;
  /** Being knocked back, in squares a second. */
  readonly push: Spot;
  /** Seconds it has been here. */
  readonly age: number;
  readonly mood: Mood;
  /** Seconds left of its mood. */
  readonly left: number;
  /** Which way it goes, in radians like `face`. */
  readonly heading: number;
  /** Seconds until it picks another way to wander. */
  readonly turn: number;
  /** Seconds until it may attack again. */
  readonly cool: number;
  /** How many times it has attacked. */
  readonly attacks: number;
  /** How high it is above the ground, and how fast it is rising. */
  readonly height: number;
  readonly rise: number;
}

/** What a monster does in one step. */
export interface Turn {
  readonly foe: Foe;
  /** How fast it walks, in squares a second. */
  readonly go?: Spot;
  /** Given only when it did something to the world. Changes to its own entry
   *  in the world are lost: they belong in `foe`. */
  readonly world?: World3dState;
}

/** The monster's moment: where Leo is from it, and what every step gets. */
export interface Moment {
  readonly world: World3dState;
  /** How far away Leo is, and which way. */
  readonly away: number;
  readonly toLeo: number;
  readonly seconds: number;
  readonly emit: Emit;
  readonly rng: Rng;
}

export interface FoeRules {
  /** How many hits beat it. */
  readonly hits: number;
  /** Half as wide as it is when it walks, in squares. */
  readonly radius: number;
  /** How near it has to be to bump into Leo. */
  readonly touch: number;
  /** How high Leo has to be to pass over it. */
  readonly clear: number;
  /** Rocks higher than this fly over it. */
  readonly tall: number;
  /** How near it has to be for the sword. */
  readonly swordReach: number;
  /** How far a hit knocks it, where 1 is as usual. */
  readonly knock: number;
  /** It comes alone when the others are beaten, and has a health bar. While
   *  its mood is "enter" nothing can hit it. */
  readonly boss?: boolean;
  /** The first one this near Leo is announced. */
  readonly announced?: number;
  /** What is different about a new one from the usual start. */
  start?(rng: Rng): Partial<Foe>;
  play(foe: Foe, moment: Moment): Turn;
}

/** The monsters that live in a place. */
export interface FoePlan {
  readonly groups: readonly {
    readonly kind: FoeKind;
    readonly count: number;
    /** How far from Leo they start. */
    readonly away: number;
  }[];
  /** They don't start on this ground. */
  readonly notOn?: Ground;
  /** Who comes when they are all beaten. */
  readonly boss?: FoeKind;
}
