// Small rocks to throw, lying about in places that have them. More come when
// Leo arrives and when the monsters do.

import { pick, type Rng } from "../../rng";
import type { Loose } from "./carry";
import { openSpots } from "./foes/spawn";
import { fits } from "./map";
import type { Spot, World3dState } from "./types";

/** Some are always near the start, so he finds out about them. */
const NEAR_START = [
  [2.2, 1.4],
  [-1.8, 2.6],
  [3.4, -2.2],
  [-2.6, -1.9],
];
const RADIUS = 0.15;
/** Kept off the ways out. */
const EXIT_ROOM = 1;

export function topUpRocks(world: World3dState, rng: Rng): World3dState {
  const { place, here } = world;
  const missing = (place.rocks ?? 0) - here.loose.filter((l) => l.what === "rock").length;
  if (missing <= 0) return world;
  const { map, exits } = place;
  const free = ({ x, z }: Spot) => fits(map, x, z, RADIUS) && exits.every((e) => Math.hypot(e.x - x, e.z - z) > EXIT_ROOM);
  const near = here.loose.length ? [] : NEAR_START.map(([x, z]) => ({ x: map.start.x + x, z: map.start.z + z })).filter(free);
  const spots = openSpots(world).filter(free);
  const anywhere = (): Spot => {
    const { x, z } = pick(rng, spots);
    return { x: x + (rng() - 0.5) * 0.6, z: z + (rng() - 0.5) * 0.6 };
  };
  let { nextId } = world;
  const rocks = Array.from({ length: missing }, (_, i): Loose => ({ id: nextId++, what: "rock", ...(near[i] ?? anywhere()) }));
  return { ...world, nextId, here: { ...here, loose: [...here.loose, ...rocks] } };
}
