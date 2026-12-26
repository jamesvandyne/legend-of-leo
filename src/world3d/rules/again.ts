// Out of hearts: nothing moves until Leo tries again. Monsters he has beaten
// stay beaten, and a boss starts over.

import { MAX_HALVES } from "./hearts";
import { settled } from "./here";
import type { Step } from "./types";

/** So a button he was already pressing doesn't start it at once. */
export const LOST_SECONDS = 1;

export const stepLost: Step = (world, input, seconds, emit) => {
  const lostFor = world.lostFor + seconds;
  if (!input.swing || lostFor < LOST_SECONDS) return { ...world, lostFor };
  emit({ type: "again" });
  const { start } = world.place.map;
  return {
    ...world,
    lost: false,
    lostFor: 0,
    exitsOpen: false,
    leo: {
      ...world.leo,
      x: start.x,
      z: start.z,
      face: 0,
      height: 0,
      rise: 0,
      walking: false,
      halves: MAX_HALVES,
      safe: 1,
      push: { x: 0, z: 0 },
      busy: null,
      mount: null,
      swing: null,
      shield: false,
      carry: null,
      swim: 0,
    },
    here: { ...settled(world.here), drops: [] },
  };
};
