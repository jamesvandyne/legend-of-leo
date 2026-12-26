// Bushes can be cut down. The place's own map changes, so everyone can walk
// there, and it stays cut while the page is open.

import type { Rng } from "../../rng";
import { dropSomething } from "./drops";
import type { Emit, World3dState } from "./types";

const DROP_CHANCE = 0.4;

export function cutBush(world: World3dState, square: number, emit: Emit, rng: Rng): World3dState {
  const { place } = world;
  const { map } = place;
  if (map.things[square] !== "bush") return world;
  const at = { x: (square % map.width) + 0.5, z: Math.floor(square / map.width) + 0.5 };
  emit({ type: "bushCut", at });
  const things = map.things.map((thing, i) => (i === square ? null : thing));
  return dropSomething({ ...world, place: { ...place, map: { ...map, things } } }, at, DROP_CHANCE, rng);
}
