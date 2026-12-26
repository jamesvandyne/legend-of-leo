// Dokka waddles about, shakes its horns, then charges in a straight line and
// has to rest. Its moods are "walk", "wind", "charge" and "rest".

import { facing, moved, towards, wander } from "./moves";
import type { Foe, FoeRules } from "./types";

const SIGHT = 8;
const CHARGE_FROM = 5.5;
const CHARGE_SPEED = 5.2;
const RADIUS = 0.3;
/** It moved less than this in a step of its charge, so it ran into something. */
const STUCK = 0.01;

const rest = (foe: Foe, left: number): Foe => ({ ...foe, mood: "rest", left });

export const dokka: FoeRules = {
  hits: 4,
  radius: RADIUS,
  touch: 0.78,
  clear: 0.7,
  tall: 1,
  swordReach: 1.75,
  knock: 1,
  announced: 7,
  start: (rng) => ({ cool: rng() * 2 }),
  play(old, moment) {
    const { world, away, toLeo, seconds, emit, rng } = moment;
    const at = { x: old.x, z: old.z };
    const did = (what: "winds" | "charges" | "bonks") => emit({ type: "foeDid", kind: "dokka", did: what, at });
    const foe = { ...old, left: old.left - seconds, cool: old.cool - seconds };
    switch (foe.mood) {
      case "wind":
        if (foe.left <= 0) {
          did("charges");
          return { foe: { ...foe, mood: "charge", left: 0.85 } };
        }
        return { foe: facing(foe, foe.heading, seconds, 10) };
      case "charge": {
        if (foe.hurt > 0) return { foe: rest(foe, 1) };
        const next = moved(world.place.map, foe, towards(foe.heading, CHARGE_SPEED), seconds, RADIUS);
        const stuck = Math.hypot(next.x - foe.x, next.z - foe.z) < STUCK;
        if (stuck) did("bonks");
        return { foe: stuck || foe.left <= 0 ? rest(next, 1.1) : next };
      }
      case "rest":
        return { foe: foe.left > 0 ? foe : { ...foe, mood: "walk", cool: 1.5 + rng() * 1.5 } };
      default: {
        if (away < CHARGE_FROM && foe.cool <= 0 && foe.hurt <= 0) {
          did("winds");
          return { foe: { ...foe, mood: "wind", left: 0.7, heading: toLeo } };
        }
        const next = wander(foe, moment, SIGHT);
        return {
          foe: facing(next, next.heading, seconds, 6),
          go: foe.hurt > 0 ? undefined : towards(next.heading, away < SIGHT ? 1.2 : 0.6),
        };
      }
    }
  },
};
