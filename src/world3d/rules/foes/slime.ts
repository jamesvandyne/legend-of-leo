// The slime hops, towards Leo when he is near. Its mood is "hop" in the air
// and "walk" while it sits.

import { towards } from "./moves";
import type { FoeRules } from "./types";

const SIGHT = 6.5;
const SPEED = 3.6;
export const HOP_SECONDS = 0.35;

export const slime: FoeRules = {
  hits: 2,
  radius: 0.3,
  touch: 0.62,
  clear: 0.4,
  tall: 1,
  swordReach: 1.75,
  knock: 1,
  start: (rng) => ({ left: rng() }),
  play(foe, { away, toLeo, seconds, rng }) {
    let { mood, heading } = foe;
    let left = foe.left - seconds;
    if (left <= 0 && mood === "hop") {
      mood = "walk";
      left = 0.65 + rng() * 0.7;
    } else if (left <= 0) {
      mood = "hop";
      left = HOP_SECONDS;
      // It never aims quite straight.
      heading = away < SIGHT ? toLeo + (rng() - 0.5) * 0.6 : rng() * 2 * Math.PI;
    }
    return {
      foe: { ...foe, mood, left, heading, face: toLeo },
      go: mood === "hop" ? towards(heading, SPEED) : undefined,
    };
  },
};
