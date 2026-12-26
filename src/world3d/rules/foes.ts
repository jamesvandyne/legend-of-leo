// What the rest of the rules may ask about monsters.

import type { Spot, World3dState } from "./types";

/** The monster nearest to a spot, or null if there are none here.
 *  Nobody to find until the monsters are built. */
export function nearestFoe(_world: World3dState, _from: Spot): Spot | null {
  return null;
}

/** Whether the desert's boss, who has a tune of his own, is here. He isn't
 *  built yet. */
export function cobraIsHere(_world: World3dState): boolean {
  return false;
}
