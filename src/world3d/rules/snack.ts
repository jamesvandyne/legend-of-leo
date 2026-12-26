// The coffee shop's cookies, which give Leo a heart back.

import type { Rng } from "../../rng";
import { healLeo } from "./hearts";
import type { Emit, Step, World3dState } from "./types";

export type Snack = "cookie" | "biscotti";

const HALVES = 2;
/** Before he can have another. */
const WAIT_SECONDS = 2.5;

/** Eat one, even with full hearts. Nothing happens if he has only just had one. */
export function eatSnack(world: World3dState, emit: Emit, rng: Rng): World3dState {
  if (world.snackWait > 0) return world;
  const healed = healLeo(world, HALVES, emit);
  emit({ type: "ate", snack: rng() < 0.5 ? "cookie" : "biscotti", healed: healed !== world });
  return { ...healed, snackWait: WAIT_SECONDS };
}

export const stepSnack: Step = (world, _input, seconds) =>
  world.snackWait > 0 ? { ...world, snackWait: Math.max(0, world.snackWait - seconds) } : world;
