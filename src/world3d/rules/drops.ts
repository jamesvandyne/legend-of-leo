// Gems and hearts left behind by monsters and bushes, for Leo to walk over.

import type { Rng } from "../../rng";
import { healLeo, MAX_HALVES } from "./hearts";
import type { Spot, Step, World3dState } from "./types";

export type DropKind = "heart" | "green" | "blue";

export interface Drop extends Spot {
  readonly id: number;
  readonly kind: DropKind;
  /** Seconds since it fell. */
  readonly age: number;
}

/** What each gem is worth. */
export const GEM_WORTH = { green: 1, blue: 5 } as const;
/** A drop goes away after this many seconds. */
export const DROP_SECONDS = 14;
/** It has to bounce for a moment first. */
const READY_SECONDS = 0.3;
const REACH = 0.7;

/** Maybe leave something at a spot: a heart now and then if Leo needs one,
 *  or a gem. */
export function dropSomething(world: World3dState, at: Spot, chance: number, rng: Rng): World3dState {
  const luck = rng();
  if (luck >= chance) return world;
  const kind = luck < chance / 4 && world.leo.halves < MAX_HALVES ? "heart" : rng() < 0.2 ? "blue" : "green";
  const drop: Drop = { id: world.nextId, kind, x: at.x, z: at.z, age: 0 };
  return { ...world, nextId: world.nextId + 1, here: { ...world.here, drops: [...world.here.drops, drop] } };
}

export const stepDrops: Step = (world, _input, seconds, emit) => {
  if (!world.here.drops.length) return world;
  let next = world;
  const left: Drop[] = [];
  for (const old of world.here.drops) {
    const drop = { ...old, age: old.age + seconds };
    const { leo } = next;
    const near = !leo.busy && drop.age > READY_SECONDS && Math.hypot(leo.x - drop.x, leo.z - drop.z) < REACH;
    // A heart waits for him while he has all of his.
    if (near && drop.kind === "heart" && leo.halves < MAX_HALVES) next = healLeo(next, 2, emit);
    else if (near && drop.kind !== "heart") {
      next = { ...next, gems: next.gems + GEM_WORTH[drop.kind] };
      emit({ type: "gem", worth: GEM_WORTH[drop.kind] });
    } else if (drop.age < DROP_SECONDS) left.push(drop);
  }
  return { ...next, here: { ...next.here, drops: left } };
};
