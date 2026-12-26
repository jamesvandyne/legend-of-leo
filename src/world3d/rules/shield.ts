// Leo's shield. While it is up it stops anything from the front, he walks
// slowly facing the same way, and he can't swing.

import { holdsBall } from "./ball";
import type { Emit, Leo, Spot, Step, World3dState } from "./types";
import { turnTo } from "./walk";
import { isSwimming } from "./water";

/** How far to each side it covers, in radians. */
const COVER = 1.3;
const SAFE_SECONDS = 0.35;
const PUSH_BACK = 3;

export const stepShield: Step = (world, input) => {
  const { leo } = world;
  const shield = input.shield && !leo.busy && !leo.carry && !holdsBall(world) && !isSwimming(leo);
  return shield === leo.shield ? world : { ...world, leo: { ...leo, shield } };
};

/** Whether the shield stops something coming from a spot. */
export const blocks = (leo: Leo, from: Spot): boolean =>
  leo.shield && Math.abs(turnTo(leo.face, Math.atan2(from.x - leo.x, from.z - leo.z))) < COVER;

/** Leo stops someone with the shield and is pushed back a little. */
export function holdFast(world: World3dState, from: Spot, emit: Emit): World3dState {
  const { leo } = world;
  const away = Math.hypot(leo.x - from.x, leo.z - from.z) || 1;
  const push = { x: ((leo.x - from.x) / away) * PUSH_BACK, z: ((leo.z - from.z) / away) * PUSH_BACK };
  emit({ type: "clang" });
  return { ...world, leo: { ...leo, push, safe: SAFE_SECONDS } };
}
