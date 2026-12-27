// Where battles are seen: a clearing for the forest's and a hollow for the
// desert's. Leo never walks there. The view shows one in place of where he
// really is while a battle is on (view/arena.ts).

import { strings3d } from "../../../text/world3d";
import type { Ground, Thing, WorldMap } from "../map";
import { seededRng } from "../noise";
import type { Place, PlaceId, Spot } from "../types";

const WIDTH = 24;
const DEPTH = 24;
/** Halfway between Leo and the monster. */
export const MIDDLE: Spot = { x: 12, z: 11 };
/** Left clear all round it, and the whole way to the camera in the south. */
const CLEAR = { x: 5.2, z: 4.2 };

/** Where the two of them stand: he is nearer the camera. */
export const LEO_STANDS: Spot = { x: MIDDLE.x - 1.35, z: MIDDLE.z + 1.1 };
export const FOE_STANDS: Spot = { x: MIDDLE.x + 1.35, z: MIDDLE.z - 1.1 };

function arenaMap(ground: Ground, thing: Thing, share: number, seed: number): WorldMap {
  const rng = seededRng(seed);
  const things = Array.from({ length: WIDTH * DEPTH }, (_, square): Thing | null => {
    const x = (square % WIDTH) + 0.5 - MIDDLE.x;
    const z = Math.floor(square / WIDTH) + 0.5 - MIDDLE.z;
    const luck = rng();
    const clear = z > 0 ? Math.abs(x) < CLEAR.x : (x / CLEAR.x) ** 2 + (z / CLEAR.z) ** 2 < 1;
    if (clear) return luck > 0.9 ? "flowers" : null;
    return luck < share ? thing : null;
  });
  return { width: WIDTH, depth: DEPTH, ground: things.map(() => ground), things, start: LEO_STANDS };
}

const arena = (id: PlaceId, name: Place["name"], map: WorldMap): Place => ({ id, name, map, exits: [], stations: [], people: [] });

export const glade = (): Place => arena("glade", strings3d.forest, arenaMap("grass", "tree", 0.5, 5));
export const dunes = (): Place => arena("dunes", strings3d.desert.name, arenaMap("sand", "cactus", 0.12, 8));
