// What the 3D world's rules are about. Each part of the game (fighting,
// Sophie, rides...) has its own file with a `Step`, and index.ts plays them
// in turn.

import type { Bilingual } from "../../text";
import type { Rng } from "../../rng";
import type { Ball } from "./ball";
import type { WorldMap } from "./map";
import type { Bed, Sleep } from "./sleep";
import type { Snack } from "./snack";

export interface Spot {
  readonly x: number;
  readonly z: number;
}

/** Where someone stands and which way they face, in radians: 0 is south
 *  (towards the camera) and a quarter turn is east. */
export interface Stance extends Spot {
  readonly face: number;
}

export type PlaceId =
  | "forest"
  | "town"
  | "home"
  | "bakery"
  | "workshop"
  | "school"
  | "cafe"
  | "toys"
  | "city"
  | "lobby"
  | "suite"
  | "arcade"
  | "desert";

/** The games that cover the 3D world while they are played. */
export type ScreenId = "bakery" | "workshop" | "book" | "mill" | "munch" | "paddle" | "claw" | "hockey";

/** A way out of a place, taken by walking onto it. */
export interface Exit extends Spot {
  /** A stone glows on the ground and has a sign. Anything else is drawn by
   *  the place itself. */
  readonly kind: "stone" | "door" | "elevator";
  readonly to: PlaceId;
  readonly arrive: Stance;
}

/** Somewhere Leo can press the grab button to do something. */
export interface Station extends Spot {
  /** How near he has to be. */
  readonly reach: number;
  readonly hint: Bilingual;
  readonly use: Use;
}

/** What using a station does. Each part of the game adds its own. */
export type Use =
  | { readonly type: "open"; readonly screen: ScreenId }
  /** Leo gets up again where the station is. */
  | { readonly type: "sleep"; readonly bed: Bed }
  | { readonly type: "snack" };

/** Someone who says something when Leo comes near. They stand on a square
 *  that the map marks "solid". */
export interface Person extends Stance {
  readonly name: Bilingual;
  readonly look: PersonLook;
  /** Said in turn, one each time he comes. */
  readonly lines: readonly Bilingual[];
}

/** Colours are CSS. Only the first four are needed. */
export interface PersonLook {
  readonly hair: string;
  readonly skin: string;
  readonly top: string;
  readonly trousers: string;
  readonly sitting?: boolean;
  readonly longHair?: boolean;
  readonly beard?: boolean;
  readonly glasses?: boolean;
  /** Worn open over the top. */
  readonly cardigan?: string;
  readonly hat?: string;
  readonly apron?: string;
  /** The collar of a shirt under the top. */
  readonly collar?: string;
  readonly shoes?: string;
  readonly eyes?: string;
  readonly lips?: string;
  /** Pink cheeks. */
  readonly cheeks?: string;
  /** Holds a coffee and sips it. */
  readonly mug?: boolean;
}

export interface Place {
  readonly id: PlaceId;
  readonly name: Bilingual;
  readonly map: WorldMap;
  /** Indoors the camera stays still, over this spot. */
  readonly camera?: Spot;
  readonly exits: readonly Exit[];
  readonly stations: readonly Station[];
  readonly people: readonly Person[];
  /** Where the red ball is, in places that have it. */
  readonly ball?: Spot;
}

/** What the player asks for, from the keyboard or a touch screen. */
export interface Input {
  /** How far to go east and south, each from -1 to 1. */
  readonly x: number;
  readonly z: number;
  /** Whether each was pressed since the last step. */
  readonly jump: boolean;
  readonly swing: boolean;
  /** Pick up, throw, or use what is near. */
  readonly grab: boolean;
  /** Held down. */
  readonly shield: boolean;
}

export const NO_INPUT: Input = { x: 0, z: 0, jump: false, swing: false, grab: false, shield: false };

export interface Leo extends Stance {
  /** How high he is above the ground, and how fast he is rising. */
  readonly height: number;
  readonly rise: number;
  readonly walking: boolean;
  /** In half hearts, up to `MAX_HALVES`. */
  readonly halves: number;
  /** Seconds left in which nothing can hurt him. */
  readonly safe: number;
  /** Being knocked back, in squares a second. */
  readonly push: Spot;
  /** What has hold of him, so he doesn't walk by himself: whoever sets it
   *  moves him and lets him go. */
  readonly busy: Busy | null;
}

/** Each part of the game that takes hold of Leo adds its own. */
export type Busy = "sleeping" | "riding" | "throwing" | "asked";

export interface World3dState {
  readonly place: Place;
  readonly leo: Leo;
  /** Off just after he arrives, until he has stepped away from the way out
   *  he came by, so he isn't sent straight back. */
  readonly exitsOpen: boolean;
  /** Out of hearts. Nothing moves until he tries again. */
  readonly lost: boolean;
  /** The red ball, in places that have it. */
  readonly ball: Ball | null;
  /** While `leo.busy` is "sleeping". */
  readonly sleep: Sleep | null;
  /** Seconds until Leo can have another cookie. */
  readonly snackWait: number;
}

export type World3dEvent =
  | { readonly type: "jumped" }
  | { readonly type: "landed" }
  /** Leo is somewhere else now. */
  | { readonly type: "arrived"; readonly by: Exit["kind"] }
  | { readonly type: "opened"; readonly screen: ScreenId }
  | { readonly type: "hurt" }
  | { readonly type: "healed" }
  | { readonly type: "lost" }
  | { readonly type: "asleep" }
  /** All his hearts are back. `nap` if none were missing. */
  | { readonly type: "rested"; readonly nap: boolean }
  | { readonly type: "awake" }
  | { readonly type: "ballTaken" }
  | { readonly type: "ballThrown" }
  | { readonly type: "ballBounced" }
  | { readonly type: "ballFetched" }
  /** `healed` if it gave anything back. */
  | { readonly type: "ate"; readonly snack: Snack; readonly healed: boolean };

export type Emit = (event: World3dEvent) => void;

/** The world a moment later: never more than `LONGEST_STEP` seconds. */
export type Step = (world: World3dState, input: Input, seconds: number, emit: Emit, rng: Rng) => World3dState;
