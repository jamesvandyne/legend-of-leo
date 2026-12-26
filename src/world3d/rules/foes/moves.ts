// How monsters get about, shared by the kinds.

import { fits, type WorldMap } from "../map";
import type { Spot } from "../types";
import { turnTo } from "../walk";
import type { Foe, Moment } from "./types";

/** So many squares a second one way. */
export const towards = (heading: number, speed: number): Spot => ({ x: Math.sin(heading) * speed, z: Math.cos(heading) * speed });

/** Moved for some seconds, sliding along what it walks into. Water stops it. */
export function moved(map: WorldMap, foe: Foe, go: Spot, seconds: number, radius: number): Foe {
  let { x, z } = foe;
  if (fits(map, x + go.x * seconds, z, radius)) x += go.x * seconds;
  if (fits(map, x, z + go.z * seconds, radius)) z += go.z * seconds;
  return { ...foe, x, z };
}

/** Turned a little towards a way, more at a higher `speed`. */
export const facing = (foe: Foe, to: number, seconds: number, speed: number): Foe => ({
  ...foe,
  face: foe.face + turnTo(foe.face, to) * Math.min(1, seconds * speed),
});

/** Heading for Leo when he is within `sight`, or another way every few seconds. */
export function wander(foe: Foe, { away, toLeo, seconds, rng }: Moment, sight: number): Foe {
  const turn = foe.turn - seconds;
  const next = turn > 0 ? { ...foe, turn } : { ...foe, turn: 1.5 + rng() * 2, heading: rng() * 2 * Math.PI };
  return away < sight ? { ...next, heading: toLeo } : next;
}
