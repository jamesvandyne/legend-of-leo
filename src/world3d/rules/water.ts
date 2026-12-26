// Leo in the water: he swims, slower, and can't fight there.

import { groundShare } from "./map";
import type { Leo, Step } from "./types";

/** How deep he is, from 0 to 1, when he starts to swim. */
const DEEP = 0.45;
/** Above this he is over the water, not in it. */
const OVER = 0.2;

export const isSwimming = (leo: Leo): boolean => leo.swim > DEEP;

export const stepWater: Step = (world, _input, seconds, emit) => {
  const { leo, place } = world;
  if (leo.busy || leo.mount !== null) return leo.swim ? { ...world, leo: { ...leo, swim: 0 } } : world;
  const depth = leo.height > OVER ? 0 : groundShare(place.map, leo.x, leo.z, "water");
  const sinking = leo.swim + (depth - leo.swim) * Math.min(1, seconds * 6);
  const next = { ...leo, swim: sinking < 0.001 ? 0 : sinking };
  if (isSwimming(next) === isSwimming(leo)) return { ...world, leo: next };
  emit({ type: "swam", in: isSwimming(next) });
  // He needs his hands, so what he carries sinks.
  return { ...world, leo: isSwimming(next) ? { ...next, carry: null, swing: null, shield: false } : next };
};
