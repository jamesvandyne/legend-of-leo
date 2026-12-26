// Leo's sword. One swing hits each monster in front of him once, and cuts
// the bushes there.

import { holdsBall } from "./ball";
import { cutBush } from "./bushes";
import { FOES } from "./foes/kinds";
import { canHit, hurtFoe } from "./foes/hurt";
import { squareAt } from "./map";
import type { Step } from "./types";
import { turnTo } from "./walk";
import { isSwimming } from "./water";

export const SWING_SECONDS = 0.3;
/** From one swing to the next. */
const REST_SECONDS = 0.36;
/** How far to each side it hits, in radians. */
const SWING_WIDTH = 1.5;
const KNOCK = 9;
/** A monster this high off the ground is over the sword. */
const TOO_HIGH = 0.8;
/** Where it cuts bushes: how far out, and to which sides. */
const CUT_REACH = 0.95;
const CUT_SIDES = [-0.8, 0, 0.8];

export const stepSword: Step = (world, input, seconds, emit, rng) => {
  const { leo } = world;
  if (leo.busy) return leo.swing ? { ...world, leo: { ...leo, swing: null } } : world;
  let swing = leo.swing && leo.swing.time + seconds < REST_SECONDS ? { ...leo.swing, time: leo.swing.time + seconds } : null;
  if (!swing && input.swing && !leo.shield && !leo.carry && !holdsBall(world) && !isSwimming(leo)) {
    swing = { time: 0, hit: [] };
    emit({ type: "swung" });
  }
  if (!swing) return leo.swing ? { ...world, leo: { ...leo, swing } } : world;
  let next = world;
  if (swing.time < SWING_SECONDS) {
    for (const foe of world.here.foes) {
      const way = { x: foe.x - leo.x, z: foe.z - leo.z };
      const inFront = Math.abs(turnTo(leo.face, Math.atan2(way.x, way.z))) < SWING_WIDTH;
      if (swing.hit.includes(foe.id) || !canHit(foe) || foe.height > TOO_HIGH || !inFront || Math.hypot(way.x, way.z) >= FOES[foe.kind].swordReach) continue;
      swing = { ...swing, hit: [...swing.hit, foe.id] };
      next = hurtFoe(next, foe.id, way, KNOCK, emit, rng);
    }
    for (const side of CUT_SIDES) {
      const way = leo.face + side;
      next = cutBush(next, squareAt(world.place.map, leo.x + Math.sin(way) * CUT_REACH, leo.z + Math.cos(way) * CUT_REACH), emit, rng);
    }
  }
  return { ...next, leo: { ...next.leo, swing } };
};
