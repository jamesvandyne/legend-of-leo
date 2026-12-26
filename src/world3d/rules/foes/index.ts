// The monsters of a place: they come, move, bump into Leo, and come back a
// while after the last is beaten.

import { hurtLeo } from "../hearts";
import { topUpRocks } from "../rocks";
import { blocks, holdFast } from "../shield";
import type { Emit, Step, World3dState } from "../types";
import { FOES } from "./kinds";
import { moved } from "./moves";
import { makeRoom, spawnFoes } from "./spawn";
import type { Foe } from "./types";

export { hurtFoe, nearestFoe } from "./hurt";
export { HOP_SECONDS } from "./slime";
export { makeRoom } from "./spawn";
export type { Foe, FoeKind, FoePlan, FoeRules, Mood, Moment, Turn } from "./types";

/** Seconds until new monsters come. */
export const REFILL_SECONDS = 7;
/** How quickly a knock wears off. */
const PUSH_FADE = 8;
const BUMP_KNOCK = 10;
const BLOCK_KNOCK = 9;

export const stepFoes: Step = (world, _input, seconds, emit, rng) => {
  const plan = world.place.foes;
  if (!plan) return world;
  if (world.here.stage === "empty") {
    const wait = world.here.wait - seconds;
    if (wait > 0) return { ...world, here: { ...world.here, wait } };
    const filled = spawnFoes(world, plan, rng);
    return { ...filled, here: { ...filled.here, stage: "foes", wait: 0, fresh: true } };
  }
  let next = world;
  for (const foe of world.here.foes) {
    const leo = next.leo;
    const dx = leo.x - foe.x;
    const dz = leo.z - foe.z;
    const turn = FOES[foe.kind].play(
      { ...foe, age: foe.age + seconds, hurt: Math.max(0, foe.hurt - seconds) },
      { world: next, away: Math.hypot(dx, dz), toLeo: Math.atan2(dx, dz), seconds, emit, rng },
    );
    next = bump(replace(turn.world ?? next, walkOn(next, turn.foe, turn.go, seconds)), foe.id, emit);
  }
  if (next.here.foes.length) return next;
  emit({ type: "cleared" });
  return { ...next, here: { ...next.here, stage: "empty", wait: REFILL_SECONDS } };
};

const replace = (world: World3dState, foe: Foe): World3dState => ({
  ...world,
  here: { ...world.here, foes: world.here.foes.map((f) => (f.id === foe.id ? foe : f)) },
});

function walkOn(world: World3dState, foe: Foe, go = { x: 0, z: 0 }, seconds: number): Foe {
  const { push } = foe;
  const fade = Math.max(0, 1 - seconds * PUSH_FADE);
  const next = moved(world.place.map, foe, { x: go.x + push.x, z: go.z + push.z }, seconds, FOES[foe.kind].radius);
  return { ...next, push: { x: push.x * fade, z: push.z * fade } };
}

/** Hurt Leo if a monster touches him, unless he is above it or his shield is
 *  in the way. */
function bump(world: World3dState, id: number, emit: Emit): World3dState {
  const { leo, here } = world;
  const foe = here.foes.find((f) => f.id === id)!;
  const { touch, clear, knock } = FOES[foe.kind];
  if (leo.busy || leo.safe > 0 || leo.height >= clear || Math.hypot(foe.x - leo.x, foe.z - leo.z) >= touch) return world;
  if (!blocks(leo, foe)) return hurtLeo(world, 1, foe, emit, BUMP_KNOCK);
  const away = Math.hypot(foe.x - leo.x, foe.z - leo.z) || 1;
  const speed = (BLOCK_KNOCK * knock) / away;
  const back = { ...foe, push: { x: (foe.x - leo.x) * speed, z: (foe.z - leo.z) * speed } };
  return replace(holdFast(world, foe, emit), back);
}

/** Leo has just come, or starts again, or new monsters have come. */
export const stepRoom: Step = (world, _input, _seconds, _emit, rng) => {
  if (!world.here.fresh) return world;
  const ready = topUpRocks(makeRoom(world, rng), rng);
  return { ...ready, here: { ...ready.here, fresh: false } };
};
