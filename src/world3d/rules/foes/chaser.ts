// Monsters that wander about, and chase Leo when he is near.

import { facing, towards, wander } from "./moves";
import type { FoeRules } from "./types";

const SIGHT = 7;
const WANDER_SPEED = 0.8;

/** One that takes so many hits, and chases at so many squares a second. */
export const chaser = (hits: number, speed: number): FoeRules => ({
  hits,
  radius: 0.3,
  touch: 0.62,
  clear: 0.6,
  tall: 1,
  swordReach: 1.75,
  knock: 1,
  play(foe, moment) {
    const next = wander(foe, moment, SIGHT);
    return {
      foe: facing(next, next.heading, moment.seconds, 8),
      go: foe.hurt > 0 ? undefined : towards(next.heading, moment.away < SIGHT ? speed : WANDER_SPEED),
    };
  },
});
