// Leo's sword. One swing hits each monster in front of him once.

import { FOES } from "./foes/kinds";
import { hurtFoe } from "./foes/hurt";
import type { Step } from "./types";
import { turnTo } from "./walk";

export const SWING_SECONDS = 0.3;
/** From one swing to the next. */
const REST_SECONDS = 0.36;
/** How far to each side it hits, in radians. */
const SWING_WIDTH = 1.5;
const KNOCK = 9;

export const stepSword: Step = (world, input, seconds, emit, rng) => {
  const { leo } = world;
  if (leo.busy) return leo.swing ? { ...world, leo: { ...leo, swing: null } } : world;
  let swing = leo.swing && leo.swing.time + seconds < REST_SECONDS ? { ...leo.swing, time: leo.swing.time + seconds } : null;
  if (!swing && input.swing) {
    swing = { time: 0, hit: [] };
    emit({ type: "swung" });
  }
  if (!swing) return leo.swing ? { ...world, leo: { ...leo, swing } } : world;
  let next = world;
  if (swing.time < SWING_SECONDS)
    for (const foe of world.here.foes) {
      const way = { x: foe.x - leo.x, z: foe.z - leo.z };
      const inFront = Math.abs(turnTo(leo.face, Math.atan2(way.x, way.z))) < SWING_WIDTH;
      if (swing.hit.includes(foe.id) || !inFront || Math.hypot(way.x, way.z) >= FOES[foe.kind].swordReach) continue;
      swing = { ...swing, hit: [...swing.hit, foe.id] };
      next = hurtFoe(next, foe.id, way, KNOCK, emit, rng);
    }
  return { ...next, leo: { ...next.leo, swing } };
};
