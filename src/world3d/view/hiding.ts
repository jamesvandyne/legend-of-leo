// Whether a building is between the camera and Leo, so it can fade. No
// three.js here, so it can be tested.

import type { Spot } from "../rules";

/** A building's walls: its back left corner, its size, and its height. */
export interface Block extends Spot {
  readonly width: number;
  readonly depth: number;
  readonly tall: number;
}

interface Point extends Spot {
  readonly y: number;
}

/** A bit more than half as wide as Leo is. */
const BESIDE = 0.25;
/** When he is behind it, how far past its corners it still fades, so the way
 *  ahead shows too. */
const AROUND = 1.3;
/** From his feet to just over his head. */
const BODY = [0, 1.25];

/** Whether a building hides any of someone standing at a spot. The camera
 *  looks north and down. */
export function hides(block: Block, camera: Point, spot: Point): boolean {
  const margin = spot.z < block.z ? AROUND : BESIDE;
  return BODY.some((up) => {
    const from = { ...spot, y: spot.y + up };
    let near = 0;
    let far = 1;
    // Cut the line from him to the camera down to what is inside the block.
    for (const [at, to, low, high] of [
      [from.x, camera.x, block.x - margin, block.x + block.width + margin],
      [from.y, camera.y, 0, block.tall],
      [from.z, camera.z, block.z, block.z + block.depth],
    ]) {
      const way = to - at;
      if (Math.abs(way) < 1e-6) {
        if (at < low || at > high) return false;
        continue;
      }
      const a = (low - at) / way;
      const b = (high - at) / way;
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    }
    return near < far;
  });
}
