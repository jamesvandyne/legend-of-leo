// Things Leo picks up, carries over his head and throws. Only small rocks so
// far: another kind goes in `Carry`, and its look in view/carried.ts.

import type { Rng } from "../../rng";
import { holdsBall } from "./ball";
import { cutBush } from "./bushes";
import { FOES } from "./foes/kinds";
import { hurtFoe } from "./foes/hurt";
import type { Foe } from "./foes/types";
import { squareAt } from "./map";
import { stationNear } from "./travel";
import type { Emit, Spot, Step, World3dState } from "./types";
import { turnTo } from "./walk";
import { isSwimming } from "./water";

export type Carry = "rock";

/** Lying on the ground. */
export interface Loose extends Spot {
  readonly id: number;
  readonly what: Carry;
}

/** In the air. */
export interface Thrown extends Loose {
  readonly height: number;
  /** How fast it is rising. */
  readonly rise: number;
  readonly speed: Spot;
  /** The monster it bends towards. */
  readonly target: number | null;
}

const PICK_REACH = 0.9;
/** How far a throw finds a monster in front of him, or to any side. */
const AIM_REACH = 7.5;
const AIM_WIDTH = 1.1;
const AIM_ROUND = 2.3;
const THROW_SPEED = 9.5;
/** Over his head. */
const THROW_HEIGHT = 1.45;
const GRAVITY = 14;
/** Rocks go for this high on a monster. */
const AIM_HEIGHT = 0.35;
const KNOCK = 7;
/** How high each thing on a square stops a rock. */
const TALL = { tree: 2.6, building: 2.6, solid: 1, cactus: 1, bush: 0.7, rock: 0.5, flowers: 0 };

/** The nearest thing he can pick up from where he is. */
export function looseNear({ leo, here }: World3dState): Loose | null {
  let best: Loose | null = null;
  let nearest = PICK_REACH;
  for (const thing of here.loose) {
    const away = Math.hypot(thing.x - leo.x, thing.z - leo.z);
    if (away >= nearest) continue;
    nearest = away;
    best = thing;
  }
  return best;
}

/** Who a throw goes for: the nearest monster to where he faces, or anyone
 *  very close. */
export function aimTarget({ leo, here }: World3dState): Foe | null {
  let best: Foe | null = null;
  let least = Infinity;
  for (const foe of here.foes) {
    const away = Math.hypot(foe.x - leo.x, foe.z - leo.z);
    const aside = Math.abs(turnTo(leo.face, Math.atan2(foe.x - leo.x, foe.z - leo.z)));
    if (away > AIM_REACH || (aside > AIM_WIDTH && away > AIM_ROUND)) continue;
    if (away + aside * 3 >= least) continue;
    least = away + aside * 3;
    best = foe;
  }
  return best;
}

export const stepCarry: Step = (world, input, seconds, emit, rng) => {
  let next = fly(world, seconds, emit, rng);
  const { leo } = next;
  if (leo.busy || isSwimming(leo) || holdsBall(next)) return next;
  if (leo.carry) return input.grab || input.swing ? throwIt(next, leo.carry, emit) : next;
  if (!input.grab || leo.swing || stationNear(next)) return next;
  const thing = looseNear(next);
  if (!thing) return next;
  emit({ type: "pickedUp", what: thing.what });
  next = { ...next, leo: { ...leo, carry: thing.what } };
  return { ...next, here: { ...next.here, loose: next.here.loose.filter((l) => l !== thing) } };
};

function throwIt(world: World3dState, what: Carry, emit: Emit): World3dState {
  const { leo, here } = world;
  const target = aimTarget(world);
  const face = target ? Math.atan2(target.x - leo.x, target.z - leo.z) : leo.face;
  const way = { x: Math.sin(face), z: Math.cos(face) };
  const height = THROW_HEIGHT + leo.height;
  const thrown: Thrown = {
    id: world.nextId,
    what,
    x: leo.x + way.x * 0.3,
    z: leo.z + way.z * 0.3,
    height,
    rise: target ? riseTo(height, Math.max(0.3, Math.hypot(target.x - leo.x, target.z - leo.z) - 0.3)) : 2.2,
    speed: { x: way.x * THROW_SPEED, z: way.z * THROW_SPEED },
    target: target?.id ?? null,
  };
  emit({ type: "threw", what });
  return {
    ...world,
    nextId: world.nextId + 1,
    leo: { ...leo, face, carry: null },
    here: { ...here, thrown: [...here.thrown, thrown] },
  };
}

/** How fast to rise to come down on a monster this far away. */
function riseTo(height: number, away: number): number {
  const time = away / THROW_SPEED;
  return (AIM_HEIGHT - height + (GRAVITY / 2) * time * time) / time;
}

function fly(world: World3dState, seconds: number, emit: Emit, rng: Rng): World3dState {
  if (!world.here.thrown.length) return world;
  let next: World3dState = { ...world, here: { ...world.here, thrown: [] } };
  for (const old of world.here.thrown) next = flyOne(next, bend(world, old, seconds), seconds, emit, rng);
  return next;
}

/** Bent towards its monster, wherever it has gone. */
function bend({ here }: World3dState, thing: Thrown, seconds: number): Thrown {
  const foe = here.foes.find((f) => f.id === thing.target);
  if (!foe) return thing;
  const dx = foe.x - thing.x;
  const dz = foe.z - thing.z;
  const away = Math.hypot(dx, dz) || 1;
  const k = Math.min(1, seconds * 10);
  const { speed, rise } = thing;
  return {
    ...thing,
    speed: { x: speed.x + ((dx / away) * THROW_SPEED - speed.x) * k, z: speed.z + ((dz / away) * THROW_SPEED - speed.z) * k },
    rise: away > THROW_SPEED * 0.02 ? rise + (riseTo(thing.height, away) - rise) * k : rise,
  };
}

/** One step of a throw, up to what it hits. */
function flyOne(world: World3dState, from: Thrown, seconds: number, emit: Emit, rng: Rng): World3dState {
  const rise = from.rise - GRAVITY * seconds;
  const thing: Thrown = {
    ...from,
    rise,
    x: from.x + from.speed.x * seconds,
    z: from.z + from.speed.z * seconds,
    height: from.height + rise * seconds,
  };
  const { here } = world;
  const { map } = world.place;
  const at = { x: thing.x, z: thing.z };
  const breaks = () => emit({ type: "rockBroke", at, height: Math.max(0, thing.height) });

  const foe = here.foes.find((f) => {
    const { radius, tall } = FOES[f.kind];
    return Math.hypot(f.x - at.x, f.z - at.z) < radius + 0.2 && thing.height - f.height < tall && thing.height > f.height - 0.3;
  });
  if (foe) {
    breaks();
    return hurtFoe(world, foe.id, thing.speed, KNOCK, emit, rng);
  }
  const square = squareAt(map, at.x, at.z);
  const inWay = map.things[square];
  if (square < 0 || (inWay && thing.height < TALL[inWay])) {
    breaks();
    return cutBush(world, square, emit, rng);
  }
  if (thing.height > 0.08) return { ...world, here: { ...here, thrown: [...here.thrown, thing] } };
  if (map.ground[square] === "water") {
    emit({ type: "splash", at });
    return world;
  }
  emit({ type: "rockLanded", at });
  return { ...world, here: { ...here, loose: [...here.loose, { id: thing.id, what: thing.what, ...at }] } };
}
