// The lie of the land: how high the ground is and how much of each kind is
// at a spot. Only for drawing; the rules see a flat grid.

import type { WorldMap } from "../rules";
import { squareAt, type Ground, type Thing } from "../rules/map";
import { smoothNoise } from "../rules/noise";

const AROUND = [
  [-0.3, -0.3],
  [0.3, -0.3],
  [-0.3, 0.3],
  [0.3, 0.3],
] as const;

/** The share of a kind of ground around a spot, from 0 to 1, so the edges
 *  between kinds are soft. */
export function groundShare(map: WorldMap, x: number, z: number, kind: Ground): number {
  return AROUND.filter(([dx, dz]) => map.ground[squareAt(map, x + dx, z + dz)] === kind).length / AROUND.length;
}

/** How many of the four spots around one have a thing on their square. */
export function thingsAround(map: WorldMap, x: number, z: number, thing: Thing): number {
  return AROUND.filter(([dx, dz]) => map.things[squareAt(map, x + dx, z + dz)] === thing).length;
}

/** How many of the four spots around one are under a tree. */
export const treesAround = (map: WorldMap, x: number, z: number): number => thingsAround(map, x, z, "tree");

/** How high the ground is at a spot. */
export type Height = (x: number, z: number) => number;

/** Slightly bumpy ground that dips under water and rolls past the edge. */
export const woodlandHeight =
  (map: WorldMap): Height =>
  (x, z) => {
    const bumps = (smoothNoise(x * 1.3 + 50, z * 1.3) - 0.5) * 0.12;
    const hills = squareAt(map, x, z) < 0 ? smoothNoise(x * 0.3, z * 0.3) * 0.5 : 0;
    return bumps + hills - 0.5 * groundShare(map, x, z, "water");
  };
