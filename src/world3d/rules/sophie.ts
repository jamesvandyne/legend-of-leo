// Sophie, Leo's dog. She follows him by herself, unless another part of the
// game gives her a `task` with `tellSophie`: go somewhere, have a nap, or sit
// on something. Nothing can hurt her, and she is never in anyone's way.

import type { Rng } from "../../rng";
import { nearestFoe } from "./foes";
import { groundShare, isOpen, squareAt, type WorldMap } from "./map";
import { isClear, wayTo, type Fits } from "./route";
import type { Emit, Spot, Stance, Step, World3dState } from "./types";
import { turnTo } from "./walk";

/** Something for her to do instead of following Leo. She does it until she
 *  is told something else, or null, or goes to another place with him. */
export type SophieTask = {
  /** What it is part of: her own jobs (sophieJobs.ts) the playground or
   *  a camel. */
  readonly job?: "ball" | "nap" | "fair" | "ride" | "camel";
} & (
  /** Run there and wait. */
  | ({ readonly type: "goTo" } & Spot)
  /** Walk there, lie down and sleep. */
  | ({ readonly type: "nap" } & Stance)
  /** Get on something. While it moves, tell her again every step. */
  | ({
      readonly type: "seat";
      /** Above the ground. */
      readonly height: number;
      /** How far her nose is tipped down, in radians. */
      readonly lean?: number;
      /** Doesn't bark for joy. */
      readonly quiet?: boolean;
      /** Where she gets on and off, if she can't walk to the seat itself. */
      readonly by?: Spot;
    } & Stance)
);

export interface Sophie extends Stance {
  /** How high she is above the ground, and how fast she is rising. */
  readonly height: number;
  readonly rise: number;
  readonly walking: boolean;
  /** How deep in water she is, from 0 to 1. */
  readonly depth: number;
  readonly task: SophieTask | null;
  /** Whether she has got to where her task is: at the spot, asleep or
   *  sitting. False until the step after she is told. */
  readonly there: boolean;
  /** Seconds until she jumps after Leo, or null. */
  readonly hopIn: number | null;
  /** Whether Leo was in the air a moment ago. */
  readonly sawJump: boolean;
  /** Seconds before she may bark again. */
  readonly barkIn: number;
  /** Seconds she has tried to walk and got nowhere. */
  readonly stuck: number;
}

/** Half as wide as she is, in squares. */
const RADIUS = 0.2;
/** Deeper than this she swims. */
export const SWIMMING = 0.45;
/** Where she likes to be: this far behind Leo and to his side. */
const BEHIND = 1.2;
const BESIDE = 0.5;
/** She stops this near to that spot, or to him. */
const CLOSE = 0.35;
const NEAR_LEO = 0.9;
/** Further from him than this, she catches up at once. */
const TOO_FAR = 7.5;
/** Seconds of getting nowhere before she catches up. */
const STUCK_SECONDS = 1;
/** Squares a second for each task. */
const TASK_SPEED = { goTo: 4.6, nap: 3, seat: 4.2 } as const;
/** How near a spot counts as being there. */
const THERE = { goTo: 0.3, nap: 0.3, seat: 0.45 } as const;
/** If there is no way to a spot, being this near will do. */
const NEAR_ENOUGH = 1.5;
const HOP_AFTER = 0.15;
const HOP_SPEED = 4.2;
const GRAVITY = 20;
const BARK_REACH = 3.6;

const distance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

/** Where she can be: anywhere Leo can stand, and in water. */
function room(map: WorldMap): Fits {
  const open = (x: number, z: number) => {
    const square = squareAt(map, x, z);
    return isOpen(map, square) || (square >= 0 && map.ground[square] === "water" && map.things[square] === null);
  };
  return (x, z) =>
    open(x - RADIUS, z - RADIUS) && open(x + RADIUS, z - RADIUS) && open(x - RADIUS, z + RADIUS) && open(x + RADIUS, z + RADIUS);
}

/** Give her something to do, or let her follow Leo again with null. */
export function tellSophie(world: World3dState, task: SophieTask | null): World3dState {
  const { sophie } = world;
  if (task === null && sophie.task === null) return world;
  // Being told again how the thing she sits on has moved keeps her on it.
  const still = task !== null && task.type !== "goTo" && task.type === sophie.task?.type && sophie.there;
  const again = task?.type === "seat" && sophie.task?.type === "seat";
  const told: Sophie = { ...sophie, task, there: still, stuck: again ? sophie.stuck : 0 };
  if (still || !sophie.there || sophie.task?.type === "goTo") return { ...world, sophie: told };
  // She hops down from where she was, onto somewhere she fits.
  return { ...world, sophie: { ...told, ...openSpotNear(world.place.map, (sophie.task?.type === "seat" && sophie.task.by) || sophie), height: 0, rise: 0, hopIn: 0.05 } };
}

/** Sophie standing beside Leo, with nothing to do. */
export function sophieBeside(map: WorldMap, leo: Stance): Sophie {
  return {
    ...spotBeside(map, leo),
    face: leo.face,
    height: 0,
    rise: 0,
    walking: false,
    depth: 0,
    task: null,
    there: false,
    hopIn: null,
    sawJump: false,
    barkIn: 2,
    stuck: 0,
  };
}

/** Somewhere just behind Leo that she fits, with nothing between them. */
function spotBeside(map: WorldMap, leo: Stance): Spot {
  const fits = room(map);
  for (let i = 0; i < 16; i++) {
    const angle = leo.face + Math.PI + i * 0.8;
    const away = i < 8 ? 1 : 1.6;
    const spot = { x: leo.x + Math.sin(angle) * away, z: leo.z + Math.cos(angle) * away };
    if (isClear(fits, leo, spot)) return spot;
  }
  return { x: leo.x, z: leo.z };
}

/** The nearest spot to one that she fits, or the same one if she does. */
function openSpotNear(map: WorldMap, { x, z }: Spot): Spot {
  const fits = room(map);
  if (fits(x, z)) return { x, z };
  let best: Spot | null = null;
  for (let sz = 0; sz < map.depth; sz++)
    for (let sx = 0; sx < map.width; sx++) {
      const middle = { x: sx + 0.5, z: sz + 0.5 };
      if ((!best || distance(middle, { x, z }) < distance(best, { x, z })) && fits(middle.x, middle.z)) best = middle;
    }
  return best ?? { x, z };
}

/** Her step, given how to find the nearest monster to a spot. */
export const sophieStep =
  (findFoe: (world: World3dState, from: Spot) => Spot | null): Step =>
  (world, _input, seconds, emit, rng) => {
    const { place, leo } = world;
    if (world.lost) return world.sophie.walking ? { ...world, sophie: { ...world.sophie, walking: false } } : world;
    let sophie = world.sophie.task ? doTask(world, seconds, emit) : follow(world, seconds, emit);
    if (sophie.there && sophie.task?.type !== "goTo") return { ...world, sophie: enjoy(sophie, seconds, emit, rng) };
    sophie = hop(sophie, leo.height > 0, seconds);
    const water = groundShare(place.map, sophie.x, sophie.z, "water");
    sophie = {
      ...sophie,
      depth: sophie.depth + (water - sophie.depth) * Math.min(1, seconds * 6),
      barkIn: Math.max(0, sophie.barkIn - seconds),
    };
    if (sophie.barkIn === 0) {
      const foe = findFoe(world, sophie);
      if (foe && distance(foe, sophie) < BARK_REACH) {
        emit({ type: "barked" });
        sophie = { ...sophie, barkIn: 1.4 + rng(), face: Math.atan2(foe.x - sophie.x, foe.z - sophie.z) };
      }
    }
    return { ...world, sophie };
  };

export const stepSophie: Step = sophieStep((world, from) => nearestFoe(world, from)?.foe ?? null);

function follow({ place: { map }, leo, sophie }: World3dState, seconds: number, emit: Emit): Sophie {
  const catchUp = (): Sophie => {
    emit({ type: "caughtUp" });
    return { ...sophie, ...spotBeside(map, leo), walking: false, stuck: 0 };
  };
  const toLeo = distance(sophie, leo);
  if (toLeo > TOO_FAR) return catchUp();
  const sin = Math.sin(leo.face);
  const cos = Math.cos(leo.face);
  const behind = { x: leo.x - sin * BEHIND + cos * BESIDE, z: leo.z - cos * BEHIND - sin * BESIDE };
  const goal = room(map)(behind.x, behind.z) ? behind : leo;
  const away = distance(sophie, goal);
  if (away <= CLOSE || toLeo <= NEAR_LEO) {
    const turn = turnTo(sophie.face, Math.atan2(leo.x - sophie.x, leo.z - sophie.z));
    return { ...sophie, face: sophie.face + turn * Math.min(1, seconds * 4), walking: false, stuck: 0 };
  }
  const speed = (away > 3 ? 5.2 : away > 1.2 ? 3.8 : 2.2) * (sophie.depth > SWIMMING ? 0.7 : 1);
  const walked = walkTo(map, sophie, goal, speed, seconds).sophie;
  return walked.stuck > STUCK_SECONDS ? catchUp() : walked;
}

function doTask({ place: { map }, sophie }: World3dState, seconds: number, emit: Emit): Sophie {
  const task = sophie.task!;
  const arrive = (from: Sophie): Sophie => {
    if (task.type === "goTo") return { ...from, there: true, walking: false, stuck: 0 };
    if (task.type === "seat" && !task.quiet) emit({ type: "barked" });
    return { ...onto(from, task), stuck: 0, barkIn: 2.5 };
  };
  if (task.type !== "goTo" && sophie.there) return onto(sophie, task);
  const to = (task.type === "seat" && task.by) || task;
  if (distance(sophie, to) <= THERE[task.type]) return arrive(sophie);
  const { sophie: walked, ends } = walkTo(map, sophie, to, TASK_SPEED[task.type], seconds);
  if (!ends && walked.stuck <= STUCK_SECONDS) return { ...walked, there: false };
  if (distance(walked, to) <= NEAR_ENOUGH) return arrive(walked);
  // There is no way there, so she finds one of her own.
  emit({ type: "caughtUp" });
  return arrive({ ...walked, ...openSpotNear(map, to) });
}

/** Asleep or sitting where her task is. */
function onto(sophie: Sophie, task: Exclude<SophieTask, { type: "goTo" }>): Sophie {
  const { x, z, face } = task;
  return { ...sophie, x, z, face, height: task.type === "seat" ? task.height : 0, rise: 0, depth: 0, hopIn: null, walking: false, there: true };
}

/** A ride makes her bark now and then. */
function enjoy(sophie: Sophie, seconds: number, emit: Emit, rng: Rng): Sophie {
  if (sophie.task?.type !== "seat" || sophie.task.quiet) return sophie;
  const barkIn = sophie.barkIn - seconds;
  if (barkIn > 0) return { ...sophie, barkIn };
  emit({ type: "barked" });
  return { ...sophie, barkIn: 2.5 + rng() * 2 };
}

/** A step towards a spot, round whatever is in the way. `ends` is whether
 *  she is as near as she can get. */
function walkTo(map: WorldMap, sophie: Sophie, to: Spot, speed: number, seconds: number): { sophie: Sophie; ends: boolean } {
  const fits = room(map);
  const { spot, ends } = wayTo(map, fits, sophie, to);
  const away = distance(sophie, spot);
  if (ends || away === 0) return { sophie: { ...sophie, walking: false, stuck: sophie.stuck + seconds }, ends };
  const far = Math.min(away, speed * seconds);
  const goX = ((spot.x - sophie.x) / away) * far;
  const goZ = ((spot.z - sophie.z) / away) * far;
  let { x, z } = sophie;
  // One way at a time, so she slides round corners.
  if (fits(x + goX, z)) x += goX;
  if (fits(x, z + goZ)) z += goZ;
  const walked = Math.hypot(x - sophie.x, z - sophie.z);
  const turn = turnTo(sophie.face, Math.atan2(goX, goZ));
  const face = sophie.face + turn * Math.min(1, seconds * 10);
  const stuck = walked < far * 0.2 ? sophie.stuck + seconds : 0;
  return { sophie: { ...sophie, x, z, face, walking: stuck === 0, stuck }, ends: false };
}

/** Jump a moment after Leo does, and come down again. */
function hop(sophie: Sophie, leoUp: boolean, seconds: number): Sophie {
  let { height, rise, hopIn } = sophie;
  if (leoUp && !sophie.sawJump) hopIn = HOP_AFTER;
  if (hopIn !== null && (hopIn -= seconds) <= 0) {
    hopIn = null;
    if (height === 0 && sophie.depth < SWIMMING) rise = HOP_SPEED;
  }
  if (height > 0 || rise > 0) {
    rise -= GRAVITY * seconds;
    height += rise * seconds;
    if (height <= 0) height = rise = 0;
  }
  return { ...sophie, height, rise, hopIn, sawJump: leoUp };
}
