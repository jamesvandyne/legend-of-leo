// Leo's hearts, for every part of the game that hurts or heals him.

import type { Emit, Leo, Spot, World3dState } from "./types";

/** Three hearts, in halves. The hearts he has in the picture world don't count here. */
export const MAX_HALVES = 6;
const SAFE_SECONDS = 1;
const KNOCK_SPEED = 7;

/** Take half hearts away and knock him back from a spot, unless he was hurt
 *  a moment ago. */
export function hurtLeo(world: World3dState, halves: number, from: Spot, emit: Emit, knock = KNOCK_SPEED): World3dState {
  const { leo } = world;
  if (leo.safe > 0 || world.lost) return world;
  const away = Math.hypot(leo.x - from.x, leo.z - from.z) || 1;
  const push = { x: ((leo.x - from.x) / away) * knock, z: ((leo.z - from.z) / away) * knock };
  const hurt: Leo = { ...leo, halves: Math.max(0, leo.halves - halves), safe: SAFE_SECONDS, push };
  emit({ type: "hurt" });
  if (hurt.halves === 0) emit({ type: "lost" });
  return { ...world, leo: hurt, lost: hurt.halves === 0 };
}

/** Give half hearts back. */
export function healLeo(world: World3dState, halves: number, emit: Emit): World3dState {
  const { leo } = world;
  if (leo.halves >= MAX_HALVES) return world;
  emit({ type: "healed" });
  return { ...world, leo: { ...leo, halves: Math.min(MAX_HALVES, leo.halves + halves) } };
}
