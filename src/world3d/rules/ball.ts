// The red ball: Leo picks it up, carries it over his head and throws it. It
// bounces off things and rolls to a stop where he can reach it, and the dog
// can bring it back.

import { isOpen, squareAt } from "./map";
import { stationNear } from "./travel";
import type { Emit, Place, Spot, Step, World3dState } from "./types";

export interface Ball extends Spot {
  /** "resting" lies on the ground, "flying" bounces and rolls, "held" is
   *  over Leo's head, and "fetched" is in the dog's mouth. */
  readonly state: "resting" | "held" | "flying" | "fetched";
  /** How high its lowest point is. */
  readonly height: number;
  /** Squares a second: east, south, and up. */
  readonly speed: Spot;
  readonly rise: number;
  /** Since Leo threw it, or null when nobody has to fetch it. */
  readonly thrown: number | null;
}

export const BALL_RADIUS = 0.18;
/** How high Leo holds it, and how far in front of him it is let go. */
export const HELD_HEIGHT = 1.12;
const THROW_AHEAD = 0.4;
const REACH = 0.9;
/** Along the ground and up, and further outdoors. */
const INDOORS = { speed: 6.5, rise: 2.5 };
const OUTDOORS = { speed: 8, rise: 3.5 };
const GRAVITY = 14;
/** How much of its speed it keeps off a wall, and off the ground. */
const WALL_BOUNCE = 0.65;
const FLOOR_BOUNCE = 0.5;
/** Falling slower than this, it doesn't bounce again. */
const LAST_BOUNCE = 1.2;
const ROLL_FADE = 4;
const STOPPED = 0.2;
/** It flies over furniture, bushes and rocks from this high up. */
const LOW_THINGS = 0.8;
/** On top of something it keeps rolling at least this fast, so it comes off. */
const ROLL_OFF = 1.5;
/** Thrown and not back after this long, it goes back to its own spot. */
const LOST_SECONDS = 14;

const STILL = { speed: { x: 0, z: 0 }, rise: 0 };

/** The ball at its own spot in a place, or null where there is none. */
export const restingBall = ({ ball }: Place): Ball | null => (ball ? { state: "resting", ...ball, height: 0, ...STILL, thrown: null } : null);

export const holdsBall = ({ ball }: World3dState): boolean => ball?.state === "held";

/** Whether Leo can pick the ball up from where he is. If he can use something
 *  too, the nearer one counts. */
export function ballNear(world: World3dState): boolean {
  const { ball, leo } = world;
  return ball?.state === "resting" && !leo.busy && !leo.carry && Math.hypot(ball.x - leo.x, ball.z - leo.z) < REACH && !stationNear(world);
}

/** The dog has the ball in its mouth, there. Call it as the dog moves. */
export function dogTakesBall(world: World3dState, at: Spot): World3dState {
  const { ball } = world;
  if (!ball || ball.state === "held") return world;
  return { ...world, ball: { ...ball, state: "fetched", x: at.x, z: at.z, height: 0, ...STILL } };
}

/** The dog brings the ball back and puts it down there, on an open square. */
export function dogBringsBall(world: World3dState, at: Spot, emit: Emit): World3dState {
  if (world.ball?.state !== "fetched") return world;
  emit({ type: "ballFetched" });
  return { ...world, ball: { state: "resting", x: at.x, z: at.z, height: 0, ...STILL, thrown: null } };
}

export const stepBall: Step = (world, input, seconds, emit) => {
  const { ball, leo } = world;
  if (!ball) return world;
  if (ball.state === "held") {
    if ((input.grab || input.swing) && !leo.busy) {
      emit({ type: "ballThrown" });
      return { ...world, ball: throwBall(world) };
    }
    return { ...world, ball: { ...ball, x: leo.x, z: leo.z, height: leo.height + HELD_HEIGHT } };
  }
  if (input.grab && ballNear(world)) {
    emit({ type: "ballTaken" });
    return { ...world, ball: { ...ball, state: "held", x: leo.x, z: leo.z, height: leo.height + HELD_HEIGHT, thrown: null } };
  }
  if (ball.thrown === null) return world;
  const thrown = ball.thrown + seconds;
  // Nobody brought it, or it is stuck somewhere.
  if (thrown > LOST_SECONDS) return { ...world, ball: restingBall(world.place) };
  return { ...world, ball: ball.state === "flying" ? fly({ ...ball, thrown }, world.place, seconds, emit) : { ...ball, thrown } };
};

function throwBall({ leo, place }: World3dState): Ball {
  const { speed, rise } = place.camera ? INDOORS : OUTDOORS;
  const east = Math.sin(leo.face);
  const south = Math.cos(leo.face);
  const height = leo.height + HELD_HEIGHT;
  const ahead = { x: leo.x + east * THROW_AHEAD, z: leo.z + south * THROW_AHEAD };
  const from = stops(place, ahead.x, ahead.z, height) ? leo : ahead;
  return { state: "flying", x: from.x, z: from.z, height, speed: { x: east * speed, z: south * speed }, rise, thrown: 0 };
}

/** Whether something on a square stops the ball at a height. */
function stops({ map, camera }: Place, x: number, z: number, height: number): boolean {
  const square = squareAt(map, x, z);
  if (square < 0) return true;
  // A room's walls are round its edge. The doorway stops the ball too, so it
  // doesn't roll out.
  if (camera && (x < 1 || z < 1 || x >= map.width - 1 || z >= map.depth - 1)) return true;
  const thing = map.things[square];
  if (thing === "tree" || thing === "building") return true;
  return thing !== null && thing !== "flowers" && height < LOW_THINGS;
}

function fly(ball: Ball, place: Place, seconds: number, emit: Emit): Ball {
  let { x, z, height, rise } = ball;
  let { x: east, z: south } = ball.speed;
  const nextX = x + east * seconds;
  const nextZ = z + south * seconds;
  const wasHigh = height;
  if (stops(place, nextX + Math.sign(east) * BALL_RADIUS, z, wasHigh)) {
    east *= -WALL_BOUNCE;
    emit({ type: "ballBounced" });
  } else x = nextX;
  if (stops(place, x, nextZ + Math.sign(south) * BALL_RADIUS, wasHigh)) {
    south *= -WALL_BOUNCE;
    emit({ type: "ballBounced" });
  } else z = nextZ;

  // What it comes down on: the ground, or the top of something low.
  const onTop = !isOpen(place.map, squareAt(place.map, x, z));
  const floor = onTop ? LOW_THINGS : 0;
  rise -= GRAVITY * seconds;
  height += rise * seconds;
  if (height <= floor) {
    height = floor;
    if (rise < -LAST_BOUNCE) {
      rise *= -FLOOR_BOUNCE;
      emit({ type: "ballBounced" });
    } else rise = 0;
    const speed = Math.hypot(east, south);
    const kept = 1 - Math.min(1, seconds * ROLL_FADE);
    const slower = onTop && speed ? Math.max(kept, ROLL_OFF / speed) : kept;
    east *= slower;
    south *= slower;
  }
  const stopped = height === 0 && rise === 0 && Math.hypot(east, south) < STOPPED;
  return stopped ? { ...ball, state: "resting", x, z, height: 0, ...STILL } : { ...ball, x, z, height, speed: { x: east, z: south }, rise };
}
