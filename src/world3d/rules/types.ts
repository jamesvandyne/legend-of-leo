// What the 3D world's rules are about. Each part of the game (fighting,
// Sophie, rides...) has its own file with a `Step`, and index.ts plays them
// in turn.

import type { Attack, Battle, Prowl, Wild } from "./battle";
import type { Bite } from "./bite";
import type { CamelPark } from "./camels";
import type { Bilingual } from "../../text";
import type { Rng } from "../../rng";
import type { Carry } from "./carry";
import type { FoeDeed, FoeKind, FoePlan } from "./foes/types";
import type { Fair, FairGame, FairResult } from "./fair";
import type { Here } from "./here";
import type { Ball } from "./ball";
import type { WorldMap } from "./map";
import type { Ride, RideKind, SophieRide } from "./rides";
import type { Sophie } from "./sophie";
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
  | "desert"
  /** Only seen in battles: nothing leads there. */
  | "glade"
  | "dunes";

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
  /** Get on this camel, or off the one he is on. */
  | { readonly type: "mount"; readonly camel: number }
  | { readonly type: "dismount" }
  | { readonly type: "ride"; readonly ride: RideKind }
  | { readonly type: "snack" }
  | { readonly type: "play"; readonly game: FairGame };

/** Someone who says something when Leo comes near. They stand on a square
 *  that the map marks "solid". */
export interface Person extends Stance {
  readonly name: Bilingual;
  readonly look: PersonLook;
  /** Said in turn, one each time he comes. */
  readonly lines: readonly Bilingual[];
  /** Leo's mum or dad. */
  readonly family?: boolean;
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
  /** How far it may move from there each way to go along with Leo. */
  readonly roam?: Spot;
  readonly exits: readonly Exit[];
  readonly stations: readonly Station[];
  readonly people: readonly Person[];
  /** The monsters that live here, if any. */
  readonly foes?: FoePlan;
  /** The battles that surprise Leo while he walks here, if any. */
  readonly wild?: Wild;
  /** How many small rocks lie about, to throw. */
  readonly rocks?: number;
  /** Where the red ball is, in places that have it. */
  readonly ball?: Spot;
  readonly camels?: CamelPark;
  /** How many tumbleweeds roll by. */
  readonly weeds?: number;
  /** Where Sophie naps while Leo sleeps. Without one she lies down where she is. */
  readonly dogBed?: Stance;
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
  /** Which answer was pressed, from 0, if one was. */
  readonly answer?: number;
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
  /** The camel he is on, by its id. He steers it, so unlike `busy` it leaves
   *  him free to walk, fight and travel. */
  readonly mount: number | null;
  /** A swing of the sword: seconds since it began, and the monsters it has
   *  hit. It lasts a little past the swing, until he can swing again. */
  readonly swing: { readonly time: number; readonly hit: readonly number[] } | null;
  /** Behind his shield. */
  readonly shield: boolean;
  /** Over his head. */
  readonly carry: Carry | null;
  /** How deep in water he is, from 0 to 1. See `isSwimming`. */
  readonly swim: number;
}

/** Each part of the game that takes hold of Leo adds its own. */
export type Busy = "sleeping" | "riding" | "throwing" | "asked" | "battling";

/** What the rules need to know about the player. */
export interface Player {
  /** The school grades chosen, for questions. */
  readonly grades: readonly number[];
  /** Asked for less motion. */
  readonly calm: boolean;
}

export interface World3dState {
  readonly player: Player;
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
  /** Seconds since then. */
  readonly lostFor: number;
  /** What is in this place now: monsters and what they drop. */
  readonly here: Here;
  /** The other places he has been to, as he left them. */
  readonly away: Partial<Record<PlaceId, { readonly place: Place; readonly here: Here }>>;
  /** Not saved, and nothing to spend them on yet. */
  readonly gems: number;
  /** For the next monster, gem... so the view can tell them apart. */
  readonly nextId: number;
  /** The red ball, in places that have it. */
  readonly ball: Ball | null;
  /** While `leo.busy` is "sleeping". */
  readonly sleep: Sleep | null;
  /** What Leo is on at the playground, while `leo.busy` is "riding". */
  readonly ride: Ride | null;
  readonly sophieRide: SophieRide | null;
  /** Seconds until Leo can have another cookie. */
  readonly snackWait: number;
  /** Seconds until a cactus can prick him again. */
  readonly prickWait: number;
  /** The King Cobra's bite, until its question is over. */
  readonly bite: Bite | null;
  /** The questions asked already, oldest first. */
  readonly factsAsked: readonly string[];
  /** The kanji asked in battles already, oldest first. */
  readonly kanjiAsked: readonly string[];
  /** A battle, until it is over. */
  readonly battle: Battle | null;
  /** How far off the next one is. */
  readonly prowl: Prowl;
  /** The people Leo is near enough to talk to. */
  readonly talking: readonly Person[];
  /** A round of one of the Toy Shop's games, and for a while after it. */
  readonly fair: Fair | null;
}

export type World3dEvent =
  | { readonly type: "jumped" }
  | { readonly type: "landed" }
  /** Leo is somewhere else now. */
  | { readonly type: "arrived"; readonly by: Exit["kind"] }
  | { readonly type: "opened"; readonly screen: ScreenId }
  | { readonly type: "hurt" }
  /** `inBed` is how many half hearts he has now, when sleep gave one back. */
  | { readonly type: "healed"; readonly inBed?: number }
  | { readonly type: "lost" }
  /** Sophie barks. */
  | { readonly type: "barked" }
  /** Sophie was too far away or stuck, and is beside him again. */
  | { readonly type: "caughtUp" }
  /** He tries again after losing. */
  | { readonly type: "again" }
  | { readonly type: "swung" }
  | { readonly type: "foeHit"; readonly kind: FoeKind; readonly at: Spot }
  | { readonly type: "foeBeaten"; readonly kind: FoeKind; readonly at: Spot }
  /** What a monster was seen to do: shake its horns, charge, run into
   *  something, spit, jump or land. */
  | { readonly type: "foeDid"; readonly kind: FoeKind; readonly did: FoeDeed; readonly at: Spot }
  /** The first of a kind that is announced comes near. */
  | { readonly type: "foeMet"; readonly kind: FoeKind }
  /** `again` when he starts over after Leo lost to him or left. */
  | { readonly type: "bossArrived"; readonly kind: FoeKind; readonly again: boolean }
  /** Said instead of "foeBeaten". */
  | { readonly type: "bossBeaten"; readonly kind: FoeKind; readonly at: Spot }
  /** A blob of slime burst on Leo or the ground. */
  | { readonly type: "splat"; readonly at: Spot }
  /** The last monster is beaten, where they have no boss. */
  | { readonly type: "cleared" }
  | { readonly type: "gem"; readonly worth: number }
  /** The shield stopped something. */
  | { readonly type: "clang" }
  | { readonly type: "bushCut"; readonly at: Spot }
  | { readonly type: "pickedUp"; readonly what: Carry }
  | { readonly type: "threw"; readonly what: Carry }
  | { readonly type: "rockBroke"; readonly at: Spot; readonly height: number }
  | { readonly type: "rockLanded"; readonly at: Spot }
  /** Leo starts or stops swimming. */
  | { readonly type: "swam"; readonly in: boolean }
  /** Something small fell in the water. */
  | { readonly type: "splash"; readonly at: Spot }
  /** Leo has come near someone, who starts to talk. */
  | { readonly type: "greeted"; readonly person: Person }
  /** Leo gets on something at the playground. */
  | { readonly type: "gotOn"; readonly ride: RideKind }
  /** He sets off down the slide. */
  | { readonly type: "whee" }
  | { readonly type: "asleep" }
  /** All his hearts are back. `nap` if none were missing. */
  | { readonly type: "rested"; readonly nap: boolean }
  | { readonly type: "awake" }
  | { readonly type: "ballTaken" }
  | { readonly type: "ballThrown" }
  | { readonly type: "ballBounced" }
  | { readonly type: "ballFetched" }
  /** Leo ran into a cactus. */
  | { readonly type: "pricked"; readonly at: Spot }
  /** Leo and Sophie got on a camel, or off it. */
  | { readonly type: "mounted"; readonly at: Spot }
  | { readonly type: "dismounted" }
  /** The King Cobra's bite landed, and a question is up. */
  | { readonly type: "asked" }
  | { readonly type: "answered"; readonly right: boolean }
  /** The answer has been shown, and the fight goes on. */
  | { readonly type: "biteOver"; readonly fact: string; readonly end: "blocked" | "wrong" | "late" }
  /** A wild monster pulls Leo into a battle. */
  | { readonly type: "battleBegan"; readonly kind: FoeKind }
  /** He has picked an attack, and a question is up. */
  | { readonly type: "battleAsked"; readonly attack: Attack }
  | { readonly type: "battleMissed" }
  | { readonly type: "battleWon"; readonly kind: FoeKind; readonly gems: number }
  | { readonly type: "battleFled" }
  /** A tumbleweed rolled into Leo. */
  | { readonly type: "weedBumped"; readonly at: Spot }
  | { readonly type: "fairStarted"; readonly game: FairGame }
  /** Tickets are won only here. */
  | { readonly type: "fairOver"; readonly result: FairResult }
  /** A slime comes out of its hole. */
  | { readonly type: "slimeUp"; readonly gold: boolean }
  | { readonly type: "slimeWhacked"; readonly gold: boolean; readonly at: Spot }
  /** A ball thrown at the cans. */
  | { readonly type: "tossed" }
  | { readonly type: "canHit" }
  | { readonly type: "canFell" }
  /** `healed` if it gave anything back. */
  | { readonly type: "ate"; readonly snack: Snack; readonly healed: boolean };

export type Emit = (event: World3dEvent) => void;

/** The world a moment later: never more than `LONGEST_STEP` seconds. */
export type Step = (world: World3dState, input: Input, seconds: number, emit: Emit, rng: Rng) => World3dState;
