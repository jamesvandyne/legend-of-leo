// What the 3D world's rules are about. Each part of the game (fighting,
// Sophie, rides...) has its own file with a `Step`, and index.ts plays them
// in turn.

import type { Bilingual } from "../../text";
import type { Rng } from "../../rng";
import type { WorldMap } from "./map";
import type { Sophie } from "./sophie";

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
export type Use = { readonly type: "open"; readonly screen: ScreenId };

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
  /** Holds a coffee and sips it. */
  readonly mug?: boolean;
}

export interface Place {
  readonly id: PlaceId;
  readonly name: Bilingual;
  readonly map: WorldMap;
  /** Indoors the camera stays still, over this spot. */
  readonly camera?: Spot;
  /** How far it may move from there each way to go along with Leo. */
  readonly roam?: Spot;
  readonly exits: readonly Exit[];
  readonly stations: readonly Station[];
  readonly people: readonly Person[];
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
  readonly sophie: Sophie;
  /** Off just after he arrives, until he has stepped away from the way out
   *  he came by, so he isn't sent straight back. */
  readonly exitsOpen: boolean;
  /** How near trouble is, from 0 to 1. The music follows it. */
  readonly danger: number;
  /** Out of hearts. Nothing moves until he tries again. */
  readonly lost: boolean;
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
  /** Sophie barks. */
  | { readonly type: "barked" }
  /** Sophie was too far away or stuck, and is beside him again. */
  | { readonly type: "caughtUp" };

export type Emit = (event: World3dEvent) => void;

/** The world a moment later: never more than `LONGEST_STEP` seconds. */
export type Step = (world: World3dState, input: Input, seconds: number, emit: Emit, rng: Rng) => World3dState;
