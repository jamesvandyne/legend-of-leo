// The monsters of a place: they come, move and bump into Leo. When the last
// is beaten their boss comes, if they have one, and a while later they all
// come back.

import { hurtLeo } from "../hearts";
import { BOSS_SECONDS, REFILL_SECONDS } from "../here";
import { topUpRocks } from "../rocks";
import { blocks, holdFast } from "../shield";
import type { Emit, Step, World3dState } from "../types";
import { FOES } from "./kinds";
import { moved } from "./moves";
import { makeRoom, spawnBoss, spawnFoes } from "./spawn";
import { canHit } from "./hurt";
import type { Foe } from "./types";

export { bossOf, canHit, hurtFoe, nearestFoe } from "./hurt";
export { HOP_SECONDS } from "./slime";
export { makeRoom } from "./spawn";
export type { Foe, FoeDeed, FoeKind, FoePlan, FoeRules, Mood, Moment, Turn } from "./types";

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
  if (world.here.stage === "boss" && !world.here.foes.length && plan.boss) {
    const wait = world.here.wait - seconds;
    if (wait > 0) return { ...world, here: { ...world.here, wait } };
    const { met } = world.here;
    emit({ type: "bossArrived", kind: plan.boss, again: met.includes(plan.boss) });
    return spawnBoss({ ...world, here: { ...world.here, wait: 0, met: [...met, plan.boss] } }, plan.boss, rng);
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
    const near = FOES[foe.kind].announced;
    if (near && Math.hypot(dx, dz) < near && !next.here.met.includes(foe.kind)) {
      emit({ type: "foeMet", kind: foe.kind });
      next = { ...next, here: { ...next.here, met: [...next.here.met, foe.kind] } };
    }
  }
  if (next.here.foes.length) return next;
  if (plan.boss) return { ...next, here: { ...next.here, stage: "boss", wait: BOSS_SECONDS } };
  emit({ type: "cleared" });
  return { ...next, here: { ...next.here, stage: "empty", met: [], wait: REFILL_SECONDS } };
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
  if (!canHit(foe) || leo.busy || leo.safe > 0 || leo.height >= clear || Math.hypot(foe.x - leo.x, foe.z - leo.z) >= touch) return world;
  if (!blocks(leo, foe)) return hurtLeo(world, 1, foe, emit, BUMP_KNOCK);
  const away = Math.hypot(foe.x - leo.x, foe.z - leo.z) || 1;
  const speed = (BLOCK_KNOCK * knock) / away;
  // A charge ends there.
  const next: Foe = foe.mood === "charge" ? { ...foe, mood: "rest", left: 1.4 } : foe;
  const back = { ...next, push: { x: (foe.x - leo.x) * speed, z: (foe.z - leo.z) * speed } };
  return replace(holdFast(world, foe, emit), back);
}

/** Leo has just come, or starts again, or new monsters have come. */
export const stepRoom: Step = (world, _input, _seconds, _emit, rng) => {
  if (!world.here.fresh) return world;
  const ready = topUpRocks(makeRoom(world, rng), rng);
  return { ...ready, here: { ...ready.here, fresh: false } };
};
