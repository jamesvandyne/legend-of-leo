// The thornling, a walking stump, wanders and then chases Leo.

import { facing, towards, wander } from "./moves";
import type { FoeRules } from "./types";

const SIGHT = 7;
const CHASE_SPEED = 1.9;
const WANDER_SPEED = 0.8;

export const thornling: FoeRules = {
  hits: 3,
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
      go: foe.hurt > 0 ? undefined : towards(next.heading, moment.away < SIGHT ? CHASE_SPEED : WANDER_SPEED),
    };
  },
};
