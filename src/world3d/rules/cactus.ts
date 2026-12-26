// Cacti are prickly: running into one bounces Leo back and costs him half a
// heart.

import { hurtLeo } from "./hearts";
import type { Spot, Step, World3dState } from "./types";

/** From the middle of its square. */
const REACH = 0.92;
const KNOCK = 6;
/** Until one can prick him again, so a bump counts once. */
const WAIT_SECONDS = 1.6;

export const stepCactus: Step = (world, _input, seconds, emit) => {
  const { leo } = world;
  if (world.prickWait > 0) return { ...world, prickWait: Math.max(0, world.prickWait - seconds) };
  if (leo.busy || !leo.walking) return world;
  const cactus = cactusNear(world);
  if (!cactus) return world;
  emit({ type: "pricked", at: cactus });
  const away = Math.hypot(leo.x - cactus.x, leo.z - cactus.z);
  const push = { x: ((leo.x - cactus.x) / away) * KNOCK, z: ((leo.z - cactus.z) / away) * KNOCK };
  // It bounces him back even just after something else hurt him.
  return hurtLeo({ ...world, leo: { ...leo, push }, prickWait: WAIT_SECONDS }, 1, cactus, emit, KNOCK);
};

function cactusNear({ leo, place: { map } }: World3dState): Spot | null {
  for (let z = Math.floor(leo.z) - 1; z <= leo.z + 1; z++)
    for (let x = Math.floor(leo.x) - 1; x <= leo.x + 1; x++) {
      const spot = { x: x + 0.5, z: z + 0.5 };
      const inside = x >= 0 && z >= 0 && x < map.width && z < map.depth;
      if (inside && map.things[z * map.width + x] === "cactus" && Math.hypot(spot.x - leo.x, spot.z - leo.z) < REACH) return spot;
    }
  return null;
}
