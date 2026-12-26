// Blobs of slime in the air. The shield stops them.

import type { Foe } from "./foes/types";
import { hurtLeo } from "./hearts";
import { squareAt } from "./map";
import { blocks, holdFast } from "./shield";
import type { Emit, Spot, Step, World3dState } from "./types";

export interface Blob extends Spot {
  readonly id: number;
  readonly height: number;
  /** How fast it is rising. */
  readonly rise: number;
  readonly speed: Spot;
}

const GRAVITY = 9;
/** They fan out this far to each side, in radians. */
const FAN = [-0.35, 0, 0.35];
/** They leave his mouth this far in front of him and this high up. */
const MOUTH = 0.9;
const MOUTH_HEIGHT = 1.1;
const FASTEST = 7;
const HIT_REACH = 0.5;
const BLOCK_REACH = 0.65;
/** The middle of Leo, and how far above and below it he can be hit. */
const LEO_MIDDLE = 0.6;
const LEO_HALF = 0.8;
const GROUND = 0.1;

/** Spit three blobs that come down as far away as Leo is. */
export function spit(world: World3dState, from: Foe, emit: Emit): World3dState {
  const { leo, here } = world;
  const ahead = Math.atan2(leo.x - from.x, leo.z - from.z);
  const away = Math.max(1.5, Math.hypot(leo.x - from.x, leo.z - from.z));
  const speed = Math.min(FASTEST, away * 1.3);
  const time = away / speed;
  let { nextId } = world;
  const blobs = FAN.map((side): Blob => ({
    id: nextId++,
    x: from.x + Math.sin(ahead) * MOUTH,
    z: from.z + Math.cos(ahead) * MOUTH,
    height: MOUTH_HEIGHT,
    rise: ((GRAVITY / 2) * time * time - MOUTH_HEIGHT) / time,
    speed: { x: Math.sin(ahead + side) * speed, z: Math.cos(ahead + side) * speed },
  }));
  emit({ type: "foeDid", kind: from.kind, did: "spits", at: { x: from.x, z: from.z } });
  return { ...world, nextId, here: { ...here, blobs: [...here.blobs, ...blobs] } };
}

export const stepBlobs: Step = (world, _input, seconds, emit) => {
  if (!world.here.blobs.length) return world;
  let next = world;
  const flying: Blob[] = [];
  for (const old of world.here.blobs) {
    const { speed } = old;
    const rise = old.rise - GRAVITY * seconds;
    const blob = { ...old, rise, x: old.x + speed.x * seconds, z: old.z + speed.z * seconds, height: old.height + rise * seconds };
    const { leo, place } = next;
    const at = { x: blob.x, z: blob.z };
    /** Where it came from, for which side of Leo that is. */
    const from = { x: blob.x - speed.x * 0.2, z: blob.z - speed.z * 0.2 };
    const away = Math.hypot(leo.x - blob.x, leo.z - blob.z);
    const level = !leo.busy && Math.abs(blob.height - leo.height - LEO_MIDDLE) < LEO_HALF;
    if (level && away < BLOCK_REACH && blocks(leo, from)) next = holdFast(next, from, emit);
    else if (level && away < HIT_REACH) {
      emit({ type: "splat", at });
      next = hurtLeo(next, 1, from, emit);
    } else if (blob.height > GROUND) flying.push(blob);
    else if (place.map.ground[squareAt(place.map, at.x, at.z)] === "water") emit({ type: "splash", at });
    else emit({ type: "splat", at });
  }
  return { ...next, here: { ...next.here, blobs: flying } };
};
