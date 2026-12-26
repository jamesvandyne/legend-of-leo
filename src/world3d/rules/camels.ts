// The camels. They wander round their park until Leo gets on one, with
// Sophie behind him. He steers it as he walks (see walk.ts), and it goes
// where he goes. When he gets off somewhere else it walks home by itself.

import type { Rng } from "../../rng";
import { strings3d } from "../../text/world3d";
import { fits, type WorldMap } from "./map";
import { wayTo } from "./route";
import { tellSophie } from "./sophie";
import type { Emit, Spot, Stance, Station, Step, World3dState } from "./types";
import { LEO_RADIUS, turnTo } from "./walk";
import { isSwimming } from "./water";

export interface Camel extends Stance {
  readonly id: number;
  /** Its fur, as a CSS colour. */
  readonly fur: string;
  /** Where it is off to, and the next corner on the way there. */
  readonly to: Spot;
  readonly next: Spot;
  /** Seconds it stands still before it goes somewhere else. */
  readonly wait: number;
  readonly walking: boolean;
  /** Grows as it walks, to move its legs. */
  readonly stride: number;
}

export interface CamelPark {
  /** Where they start. */
  readonly camels: readonly (Spot & { readonly fur: string })[];
  /** They wander between these corners. */
  readonly from: Spot;
  readonly to: Spot;
}

/** Squares a second with Leo on one: as usual, behind his shield, and while
 *  he swings his sword. */
export const CAMEL_SPEED = { walk: 3.8, shield: 2, swing: 2.6 } as const;
const WANDER_SPEED = 0.75;
/** Half as wide as a camel is when it finds its own way. */
const RADIUS = 0.4;
const RIDE_REACH = 1.5;
/** It stops rather than walk into Leo. */
const LEO_ROOM = 1.1;
const ARRIVED = 0.2;
/** How far to its side Leo gets off. */
const BESIDE = 1.1;
/** Where Sophie sits: this far behind Leo and this high up. */
const SOPHIE_BEHIND = 0.42;
const SOPHIE_HEIGHT = 1.3;
/** After he gets off, before it goes home. */
const REST_SECONDS = 2;

/** What Leo can do with a camel from where he is: get off his own, or on the
 *  nearest. */
export function camelStation({ leo, here }: World3dState): Station | null {
  if (leo.mount !== null) return { x: leo.x, z: leo.z, reach: RIDE_REACH, hint: strings3d.desert.getOff, use: { type: "getOff" } };
  if (isSwimming(leo)) return null;
  let best: Camel | null = null;
  let nearest = RIDE_REACH;
  for (const camel of here.camels) {
    const away = Math.hypot(camel.x - leo.x, camel.z - leo.z);
    if (away > nearest) continue;
    nearest = away;
    best = camel;
  }
  return best && { x: best.x, z: best.z, reach: RIDE_REACH, hint: strings3d.desert.rideCamel, use: { type: "ride", camel: best.id } };
}

export function rideCamel(world: World3dState, id: number, emit: Emit): World3dState {
  const camel = world.here.camels.find((c) => c.id === id);
  if (!camel) return world;
  const { x, z, face } = camel;
  emit({ type: "mounted", at: { x, z } });
  const leo = { ...world.leo, x, z, face, height: 0, rise: 0, push: { x: 0, z: 0 }, swim: 0, mount: id };
  return seatSophie({ ...world, leo });
}

/** Leo gets off beside the camel, where there is room for him. */
export function getOff(world: World3dState, emit: Emit): World3dState {
  const { leo, place } = world;
  const spot = [Math.PI / 2, -Math.PI / 2, Math.PI, 0]
    .map((side) => ({ x: leo.x + Math.sin(leo.face + side) * BESIDE, z: leo.z + Math.cos(leo.face + side) * BESIDE }))
    .find((s) => fits(place.map, s.x, s.z, LEO_RADIUS));
  emit({ type: "dismounted" });
  // With no room at all he stands where the camel is, which is free too.
  return letSophieDown({ ...world, leo: { ...leo, ...spot, mount: null } });
}

export const stepCamels: Step = (world, _input, seconds, _emit, rng) => {
  const park = world.place.camels;
  if (!park) return world;
  if (!world.here.camels.length) return bringCamels(world, park);
  const { leo, place } = world;
  const camels = world.here.camels.map((c) => (c.id === leo.mount ? ridden(c, world, seconds) : wander(c, park, leo, place.map, seconds, rng)));
  const next = { ...world, here: { ...world.here, camels } };
  // However he got off, she doesn't stay up there.
  return leo.mount === null ? letSophieDown(next) : seatSophie(next);
};

function bringCamels(world: World3dState, park: CamelPark): World3dState {
  let { nextId } = world;
  const camels = park.camels.map(({ x, z, fur }, i): Camel => {
    const at = { x, z };
    return { id: nextId++, fur, ...at, face: 0, to: at, next: at, wait: 1 + i, walking: false, stride: 0 };
  });
  return { ...world, nextId, here: { ...world.here, camels } };
}

/** Under Leo, and ready to rest there when he gets off. */
function ridden(camel: Camel, { leo }: World3dState, seconds: number): Camel {
  const at = { x: leo.x, z: leo.z };
  const stride = camel.stride + (leo.walking ? seconds * 7 : 0);
  return { ...camel, ...at, face: leo.face, to: at, next: at, wait: REST_SECONDS, walking: leo.walking, stride };
}

function wander(camel: Camel, park: CamelPark, leo: Spot, map: WorldMap, seconds: number, rng: Rng): Camel {
  const fit = (x: number, z: number) => fits(map, x, z, RADIUS);
  if (away(camel, camel.to) < ARRIVED) {
    const wait = camel.wait - seconds;
    if (wait > 0) return { ...camel, wait, walking: false };
    const to = { x: park.from.x + rng() * (park.to.x - park.from.x), z: park.from.z + rng() * (park.to.z - park.from.z) };
    if (!fit(to.x, to.z)) return { ...camel, walking: false };
    return { ...camel, to, next: wayTo(map, fit, camel, to).spot, wait: 2 + rng() * 4 };
  }
  // The way is only worked out again at each corner.
  if (away(camel, camel.next) < 0.05) {
    const { spot, ends } = wayTo(map, fit, camel, camel.to);
    if (ends) return { ...camel, to: { x: camel.x, z: camel.z }, walking: false };
    camel = { ...camel, next: spot };
  }
  const far = away(camel, camel.next);
  const go = Math.min(1, (WANDER_SPEED * seconds) / far);
  const x = camel.x + (camel.next.x - camel.x) * go;
  const z = camel.z + (camel.next.z - camel.z) * go;
  if (Math.hypot(x - leo.x, z - leo.z) < LEO_ROOM) return { ...camel, walking: false };
  const face = camel.face + turnTo(camel.face, Math.atan2(camel.next.x - camel.x, camel.next.z - camel.z)) * Math.min(1, seconds * 3);
  return { ...camel, x, z, face, walking: true, stride: camel.stride + seconds * 5 };
}

const away = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

/** She is up behind Leo at once, however far away she was. */
function seatSophie(world: World3dState): World3dState {
  const { x, z, face } = world.leo;
  const behind = { x: x - Math.sin(face) * SOPHIE_BEHIND, z: z - Math.cos(face) * SOPHIE_BEHIND, face };
  const told = tellSophie(world, { type: "seat", job: "camel", quiet: true, height: SOPHIE_HEIGHT, ...behind });
  return { ...told, sophie: { ...told.sophie, there: true } };
}

const letSophieDown = (world: World3dState): World3dState => (world.sophie.task?.job === "camel" ? tellSophie(world, null) : world);
