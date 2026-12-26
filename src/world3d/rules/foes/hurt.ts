// Finding monsters and hurting them.

import { dropSomething } from "../drops";
import { REFILL_SECONDS } from "../here";
import { isOpen, squareAt } from "../map";
import type { Emit, Spot, World3dState } from "../types";
import type { Rng } from "../../../rng";
import { FOES } from "./kinds";
import type { Foe } from "./types";

const HURT_SECONDS = 0.25;
const DROP_CHANCE = 0.85;
/** A boss always leaves this many gems and hearts, in a ring. */
const BOSS_DROPS = 6;
const BOSS_RING = 1.2;

/** The monster nearest a spot, and how far it is. */
export function nearestFoe({ here }: World3dState, spot: Spot): { foe: Foe; distance: number } | null {
  let best: { foe: Foe; distance: number } | null = null;
  for (const foe of here.foes) {
    const distance = Math.hypot(foe.x - spot.x, foe.z - spot.z);
    if (!best || distance < best.distance) best = { foe, distance };
  }
  return best;
}

/** The boss Leo is fighting, if any. */
export const bossOf = ({ here }: World3dState): Foe | null => here.foes.find((f) => FOES[f.kind].boss) ?? null;

/** A boss still on its way in can't be hit. */
export const canHit = (foe: Foe): boolean => foe.mood !== "enter";

/** Hit a monster once and knock it a way, `speed` squares a second. The last
 *  hit beats it, and it may drop something. */
export function hurtFoe(world: World3dState, id: number, way: Spot, speed: number, emit: Emit, rng: Rng): World3dState {
  const { here } = world;
  const foe = here.foes.find((f) => f.id === id);
  if (!foe || !canHit(foe)) return world;
  const at = { x: foe.x, z: foe.z };
  emit({ type: "foeHit", kind: foe.kind, at });
  if (foe.hits <= 1 && FOES[foe.kind].boss) return beatBoss(world, foe, emit, rng);
  if (foe.hits <= 1) {
    emit({ type: "foeBeaten", kind: foe.kind, at });
    const without = { ...world, here: { ...here, foes: here.foes.filter((f) => f !== foe) } };
    return dropSomething(without, at, DROP_CHANCE, rng);
  }
  const length = Math.hypot(way.x, way.z) || 1;
  const knock = (speed * FOES[foe.kind].knock) / length;
  const hurt: Foe = { ...foe, hits: foe.hits - 1, hurt: HURT_SECONDS, push: { x: way.x * knock, z: way.z * knock } };
  return { ...world, here: { ...here, foes: here.foes.map((f) => (f === foe ? hurt : f)) } };
}

function beatBoss(world: World3dState, { kind, x, z }: Foe, emit: Emit, rng: Rng): World3dState {
  emit({ type: "bossBeaten", kind, at: { x, z } });
  let next: World3dState = {
    ...world,
    here: { ...world.here, foes: [], blobs: [], met: [], stage: "empty", wait: REFILL_SECONDS },
  };
  for (let i = 0; i < BOSS_DROPS; i++) {
    const at = { x: x + Math.sin(i) * BOSS_RING, z: z + Math.cos(i) * BOSS_RING };
    const { map } = world.place;
    next = dropSomething(next, isOpen(map, squareAt(map, at.x, at.z)) ? at : { x, z }, 1, rng);
  }
  return next;
}
