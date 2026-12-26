// Sleeping in a bed, which gives Leo's hearts back.

import { healLeo, MAX_HALVES } from "./hearts";
import type { Emit, Spot, Step, World3dState } from "./types";

/** Where Leo lies, and how high the covers are. His feet point south. */
export interface Bed extends Spot {
  readonly height: number;
}

export interface Sleep {
  /** Where he stands when he gets up. */
  readonly up: Spot;
  readonly seconds: number;
  /** Until the next half heart. */
  readonly toHeart: number;
  /** When he had all his hearts, once he has. */
  readonly restedAt: number | null;
}

const HALF_HEART_SECONDS = 1.1;
/** How long he sleeps on with all his hearts. */
const LIE_IN = 2;
/** Presses before this don't get him up, so the one that put him to bed
 *  can't either. */
const SETTLE = 0.4;
/** How far the stick has to be pushed to get him up. */
const GET_UP_PUSH = 0.6;

export function fallAsleep(world: World3dState, bed: Bed, up: Spot, emit: Emit): World3dState {
  emit({ type: "asleep" });
  return {
    ...world,
    leo: { ...world.leo, x: bed.x, z: bed.z, height: bed.height, rise: 0, face: 0, walking: false, push: { x: 0, z: 0 }, busy: "sleeping" },
    sleep: { up: { x: up.x, z: up.z }, seconds: 0, toHeart: HALF_HEART_SECONDS, restedAt: null },
  };
}

export const stepSleep: Step = (world, input, seconds, emit) => {
  const { sleep } = world;
  if (!sleep) return world;
  const asleep = sleep.seconds + seconds;
  const pressed = input.jump || input.swing || input.grab || Math.hypot(input.x, input.z) > GET_UP_PUSH;
  if ((pressed && asleep > SETTLE) || (sleep.restedAt !== null && asleep - sleep.restedAt > LIE_IN)) {
    emit({ type: "awake" });
    return { ...world, leo: { ...world.leo, ...sleep.up, height: 0, busy: null }, sleep: null };
  }

  let next = world;
  let toHeart = sleep.toHeart - seconds;
  if (toHeart <= 0 && world.leo.halves < MAX_HALVES) {
    next = healLeo(world, 1, () => emit({ type: "healed", inBed: world.leo.halves + 1 }));
    toHeart = HALF_HEART_SECONDS;
  }
  let { restedAt } = sleep;
  if (restedAt === null && next.leo.halves >= MAX_HALVES) {
    restedAt = asleep;
    emit({ type: "rested", nap: next === world });
  }
  return { ...next, sleep: { ...sleep, seconds: asleep, toHeart, restedAt } };
};
