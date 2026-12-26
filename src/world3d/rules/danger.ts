// How near trouble is, for the music: it goes to the battle theme when a
// monster comes close, and drifts back when Leo is safe.

import { nearestFoe } from "./foes";
import type { Spot, Step, World3dState } from "./types";

/** A monster nearer than this is danger. Once there is danger it has to be
 *  further off before it is over, so one at the edge doesn't make the music
 *  flicker. */
const NEAR = 5.5;
const GONE = 7;
/** How quickly danger comes and goes. */
const RISE = 8;
const FALL = 0.8;

export const dangerStep =
  (findFoe: (world: World3dState, from: Spot) => Spot | null): Step =>
  (world, _input, seconds) => {
    // All is quiet at once when he is out of hearts.
    if (world.lost) return world.danger ? { ...world, danger: 0 } : world;
    const { danger, leo } = world;
    const foe = findFoe(world, leo);
    const reach = danger > 0.5 ? GONE : NEAR;
    const goal = foe && Math.hypot(foe.x - leo.x, foe.z - leo.z) < reach ? 1 : 0;
    if (danger === goal) return world;
    const next = danger + (goal - danger) * Math.min(1, seconds * (goal > danger ? RISE : FALL));
    return { ...world, danger: Math.abs(goal - next) < 0.03 ? goal : next };
  };

/** The King Cobra has music of his own, so he isn't danger. */
export const stepDanger: Step = dangerStep((world, from) => {
  const foe = nearestFoe(world, from)?.foe;
  return foe && foe.kind !== "cobra" ? foe : null;
});
