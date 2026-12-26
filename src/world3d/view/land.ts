// The lie of the land: how high the ground is and how much of each kind is
// at a spot. Only for drawing; the rules see a flat grid.

import type { WorldMap } from "../rules";
import { AROUND, groundShare, squareAt } from "../rules/map";
import { smoothNoise } from "../rules/noise";

/** How many of the four spots around one are under a tree. */
export function treesAround(map: WorldMap, x: number, z: number): number {
  return AROUND.filter(([dx, dz]) => map.things[squareAt(map, x + dx, z + dz)] === "tree").length;
}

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
