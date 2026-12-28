// Spending Leo's gems.

import type { World3dState } from "./types";

/** The world with `price` gems fewer, or null if Leo hasn't enough. */
export const spendGems = (world: World3dState, price: number): World3dState | null =>
  world.gems >= price ? { ...world, gems: world.gems - price } : null;
