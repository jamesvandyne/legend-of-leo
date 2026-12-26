// Where monsters start: always somewhere Leo can walk to, and never close
// to him.

import { pick, type Rng } from "../../../rng";
import { reachableFrom } from "../map";
import type { Spot, World3dState } from "../types";
import { FOES } from "./kinds";
import type { Foe, FoeKind, FoePlan } from "./types";

/** A monster nearer than this when Leo starts again is put somewhere else,
 *  this far away. */
const TOO_CLOSE = 4;
const PUT_AWAY = 6;

export function newFoe(kind: FoeKind, id: number, at: Spot, rng: Rng): Foe {
  return {
    id,
    kind,
    x: at.x,
    z: at.z,
    face: 0,
    hits: FOES[kind].hits,
    hurt: 0,
    push: { x: 0, z: 0 },
    age: rng() * 3,
    mood: "walk",
    left: 0,
    heading: rng() * 2 * Math.PI,
    turn: 0,
    height: 0,
    ...FOES[kind].start?.(rng),
  };
}

/** The middle of every square Leo can walk to. */
export function openSpots({ place: { map } }: World3dState): Spot[] {
  return Array.from(reachableFrom(map, map.start), (square) => ({
    x: (square % map.width) + 0.5,
    z: Math.floor(square / map.width) + 0.5,
  }));
}

/** One of the spots at least `away` from Leo. In a place too small for that,
 *  the furthest. */
function farSpot(spots: readonly Spot[], leo: Spot, away: number, rng: Rng): Spot {
  const distance = (s: Spot) => Math.hypot(s.x - leo.x, s.z - leo.z);
  const far = spots.filter((s) => distance(s) >= away);
  return far.length ? pick(rng, far) : spots.reduce((a, b) => (distance(b) > distance(a) ? b : a));
}

export function spawnFoes(world: World3dState, plan: FoePlan, rng: Rng): World3dState {
  const spots = openSpots(world);
  let { nextId } = world;
  const foes = plan.groups.flatMap(({ kind, count, away }) =>
    Array.from({ length: count }, () => newFoe(kind, nextId++, farSpot(spots, world.leo, away, rng), rng)),
  );
  return { ...world, nextId, here: { ...world.here, foes } };
}

/** Give Leo room when he comes to a place or tries again. */
export function makeRoom(world: World3dState, rng: Rng): World3dState {
  const { leo, here } = world;
  const close = (f: Foe) => Math.hypot(f.x - leo.x, f.z - leo.z) < TOO_CLOSE;
  if (!here.foes.some(close)) return world;
  const spots = openSpots(world);
  const foes = here.foes.map((f) =>
    close(f) ? { ...f, ...farSpot(spots, leo, PUT_AWAY, rng), push: { x: 0, z: 0 }, hurt: 0 } : f,
  );
  return { ...world, here: { ...here, foes } };
}
