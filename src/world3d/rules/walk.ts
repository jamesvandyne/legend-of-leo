// How Leo walks, turns, jumps and is knocked back.

import { fits } from "./map";
import { SWING_SECONDS } from "./sword";
import type { Leo, Step } from "./types";

/** Half as wide as Leo is, in squares. */
export const LEO_RADIUS = 0.28;
/** Squares a second. */
export const WALK_SPEED = 4.2;
/** He takes smaller steps while he swings his sword. */
const SWING_SPEED = 1.3;
const TURN_SPEED = 16;
const JUMP_SPEED = 7.2;
const GRAVITY = 22;
/** How quickly a knock wears off. */
const PUSH_FADE = 9;
/** A stick held this little doesn't count. */
const DEAD_ZONE = 0.15;

export const stepWalk: Step = (world, input, seconds, emit) => {
  const { leo, place } = world;
  const safe = Math.max(0, leo.safe - seconds);
  if (leo.busy) return { ...world, leo: { ...leo, safe, walking: false } };

  const held = Math.hypot(input.x, input.z);
  const walking = held > DEAD_ZONE;
  // Going diagonally is no faster.
  const swinging = leo.swing !== null && leo.swing.time < SWING_SECONDS;
  const speed = walking ? (swinging ? SWING_SPEED : WALK_SPEED) / Math.max(1, held) : 0;
  const goX = (input.x * speed + leo.push.x) * seconds;
  const goZ = (input.z * speed + leo.push.z) * seconds;
  let { x, z, face, height, rise } = leo;
  // One way at a time, so he slides along what he walks into.
  if (fits(place.map, x + goX, z, LEO_RADIUS)) x += goX;
  if (fits(place.map, x, z + goZ, LEO_RADIUS)) z += goZ;
  if (walking && !swinging) face += turnTo(face, Math.atan2(input.x, input.z)) * Math.min(1, seconds * TURN_SPEED);

  if (input.jump && height === 0) {
    rise = JUMP_SPEED;
    emit({ type: "jumped" });
  }
  if (height > 0 || rise > 0) {
    rise -= GRAVITY * seconds;
    height += rise * seconds;
    if (height <= 0) {
      height = rise = 0;
      emit({ type: "landed" });
    }
  }
  const fade = Math.max(0, 1 - seconds * PUSH_FADE);
  const push = { x: leo.push.x * fade, z: leo.push.z * fade };
  const next: Leo = { ...leo, x, z, face, height, rise, walking, safe, push };
  return { ...world, leo: next };
};

/** The shorter way round from one direction to another. */
export function turnTo(from: number, to: number): number {
  const turn = (to - from) % (2 * Math.PI);
  return turn > Math.PI ? turn - 2 * Math.PI : turn < -Math.PI ? turn + 2 * Math.PI : turn;
}
