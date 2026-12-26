// Finding a way round trees and walls. It is worked out again every step, so
// nothing has to be remembered, and only when the straight way is blocked.

import type { Spot } from "./types";
import { squareAt, type WorldMap } from "./map";

/** Whether someone can be at a spot. */
export type Fits = (x: number, z: number) => boolean;

/** How far apart the spots tried along a straight way are. */
const LOOK_EVERY = 0.1;

const distance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

/** Whether the straight way between two spots is free. */
export function isClear(fits: Fits, from: Spot, to: Spot): boolean {
  const looks = Math.ceil(distance(from, to) / LOOK_EVERY);
  for (let i = 0; i <= looks; i++) {
    const k = looks ? i / looks : 1;
    if (!fits(from.x + (to.x - from.x) * k, from.z + (to.z - from.z) * k)) return false;
  }
  return true;
}

/** The spot to head for on the way to another. If there is no way there, it
 *  leads to the nearest square there is a way to, and `ends` is true once
 *  that is as near as they can get. */
export function wayTo(map: WorldMap, fits: Fits, from: Spot, to: Spot): { readonly spot: Spot; readonly ends: boolean } {
  if (isClear(fits, from, to)) return { spot: to, ends: false };
  const middle = (square: number): Spot => ({ x: (square % map.width) + 0.5, z: Math.floor(square / map.width) + 0.5 });
  const path = squaresTo(map, fits, from, to).map(middle);
  const last = path[path.length - 1];
  if (distance(from, last) < 0.05) return { spot: from, ends: true };
  // Cut corners: the furthest one that can be walked to straight.
  let spot = path[0];
  for (let i = 1; i < path.length && isClear(fits, from, path[i]); i++) spot = path[i];
  // From the middle of a square, the next one is always clear.
  if (distance(from, spot) < 0.05) spot = path[1] ?? last;
  return { spot, ends: false };
}

/** The squares on the shortest way, from the one stood on to the one wanted,
 *  or to the nearest to it that can be reached. */
function squaresTo(map: WorldMap, fits: Fits, from: Spot, to: Spot): number[] {
  const first = squareAt(map, from.x, from.z);
  const wanted = squareAt(map, to.x, to.z);
  if (first < 0) return [first];
  /** The square each was reached from. */
  const back = new Int32Array(map.width * map.depth).fill(-1);
  back[first] = first;
  const queue = [first];
  let best = first;
  let nearest = Infinity;
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i];
    const x = at % map.width;
    const z = Math.floor(at / map.width);
    const away = Math.hypot(x + 0.5 - to.x, z + 0.5 - to.z);
    if (away < nearest) {
      nearest = away;
      best = at;
    }
    if (at === wanted) {
      best = at;
      break;
    }
    for (const [nx, nz] of [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ]) {
      const next = squareAt(map, nx, nz);
      if (next < 0 || back[next] >= 0 || !fits(nx + 0.5, nz + 0.5)) continue;
      back[next] = at;
      queue.push(next);
    }
  }
  const path = [best];
  while (path[0] !== first) path.unshift(back[path[0]]);
  return path;
}
