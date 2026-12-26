// Knock Down the Cans: Leo has three balls for a pyramid of six cans. An
// arrow swings from side to side, and he throws where it points. fair.ts
// starts and ends it.

import type { Rng } from "../../rng";
import type { Emit, Spot, Stance } from "./types";

interface Moving extends Spot {
  /** Of its middle, above the ground. */
  readonly height: number;
  /** Squares a second: east, south, and up. */
  readonly speed: Spot;
  readonly rise: number;
}

export interface Can extends Moving {
  readonly mood: "standing" | "flying" | "lying";
}

/** A ball in the air or rolling. */
export interface Toss extends Moving {
  /** Which of the balls it is, from 0. */
  readonly ball: number;
  /** Seconds until it is taken away. */
  readonly left: number;
  /** The cans it has hit. */
  readonly hit: readonly number[];
}

export interface Cans {
  readonly game: "cans";
  /** Not thrown yet. */
  readonly balls: number;
  /** Seconds until he can throw again. It goes on below 0. */
  readonly wait: number;
  /** Seconds the arrow has been swinging. */
  readonly aimed: number;
  readonly cans: readonly Can[];
  readonly tosses: readonly Toss[];
}

export const BALLS = 3;
export const BALL_RADIUS = 0.09;
export const CAN_RADIUS = 0.13;
export const CAN_HEIGHT = 0.28;
/** The shelf the cans are on: its middle, its size, and how high its top is. */
export const SHELF = { x: 10.6, z: 2.3, width: 3.4, depth: 0.6, height: 0.95 };
export const THROW_FROM: Stance = { x: SHELF.x, z: 6.3, face: Math.PI };

/** Where each can stands: how many cans from the middle, and which row up. */
const PYRAMID = [
  [-1, 0],
  [0, 0],
  [1, 0],
  [-0.5, 1],
  [0.5, 1],
  [0, 2],
] as const;
/** The cans each one stands on. */
const HELD_BY = [[], [], [], [0, 1], [1, 2], [3, 4]] as const;

/** How far the arrow swings each way, in radians, and how fast. */
const SWING = 0.22;
const SWING_RATE = 2;
const THROW_SPEED = 9;
const THROW_HEIGHT = 1.25;
const THROW_AHEAD = 0.3;
/** Balls go for this high above the shelf. */
const AIM_HEIGHT = 0.32;
const THROW_WAIT = 0.7;
const TOSS_SECONDS = 4;
/** A ball that has stopped bouncing is taken away this soon. */
const ROLL_SECONDS = 0.8;
const GRAVITY = 14;
/** The back wall, a little in front of it for a can. */
const WALL = 1.12;
const CAN_WALL = 1.2;
/** Things move in steps this small, so a fast ball doesn't pass through a can. */
const STEP = 1 / 240;

const STILL = { speed: { x: 0, z: 0 }, rise: 0 };

/** The pyramid, as it stands between games. */
export const PILED_CANS: readonly Can[] = PYRAMID.map(([across, up]) => ({
  mood: "standing",
  x: SHELF.x + across * (CAN_RADIUS * 2 + 0.02),
  z: SHELF.z,
  height: SHELF.height + CAN_HEIGHT * (up + 0.5),
  ...STILL,
}));

export const newCans = (): Cans => ({ game: "cans", balls: BALLS, wait: 0, aimed: 0, cans: PILED_CANS, tosses: [] });

/** Which way the arrow points. */
export const aimOf = ({ aimed }: Cans): number => Math.PI + Math.sin(aimed * SWING_RATE) * SWING;
export const canToss = ({ balls, wait }: Cans): boolean => balls > 0 && wait <= 0;

/** How many cans are off the shelf. One that fell over on it doesn't count. */
export const cansDown = ({ cans }: Cans): number => cans.filter((c) => c.height < SHELF.height - 0.05).length;
export const canTickets = (down: number): number => (down === PYRAMID.length ? 5 : down >= 3 ? 1 : 0);

/** Whether all is still and there is nothing more to throw, or throw at. */
export function cansAreDone(game: Cans): boolean {
  if (game.cans.some((c) => c.mood === "flying") || game.tosses.some((t) => t.left > ROLL_SECONDS)) return false;
  return cansDown(game) === PYRAMID.length ? game.wait < -0.6 : game.balls === 0 && game.wait < -2.2;
}

export function stepCans(game: Cans, toss: boolean, seconds: number, emit: Emit, rng: Rng): Cans {
  const aimed = game.aimed + seconds;
  let { balls, wait, tosses } = game;
  wait -= seconds;
  if (toss && canToss(game)) {
    balls--;
    wait = THROW_WAIT;
    tosses = [...tosses, throwBall(aimOf(game), balls)];
    emit({ type: "tossed" });
  }
  return { ...game, balls, wait, aimed, ...tumble(game.cans, tosses, seconds, emit, rng) };
}

function throwBall(face: number, ball: number): Toss {
  const east = Math.sin(face);
  const south = Math.cos(face);
  const time = (THROW_FROM.z - SHELF.z) / -south / THROW_SPEED;
  return {
    ball,
    x: THROW_FROM.x + east * THROW_AHEAD,
    z: THROW_FROM.z + south * THROW_AHEAD,
    height: THROW_HEIGHT,
    speed: { x: east * THROW_SPEED, z: south * THROW_SPEED },
    rise: (SHELF.height + AIM_HEIGHT - THROW_HEIGHT + (GRAVITY / 2) * time * time) / time,
    left: TOSS_SECONDS,
    hit: [],
  };
}

/** The cans and balls a moment later. */
export function tumble(from: readonly Can[], thrown: readonly Toss[], seconds: number, emit: Emit, rng: Rng): Pick<Cans, "cans" | "tosses"> {
  if (!thrown.length && !from.some((c) => c.mood === "flying")) return { cans: from, tosses: thrown };
  const cans = [...from];
  let tosses = [...thrown];
  /** Send a can flying. `wild` is how much is up to chance. */
  const knock = (i: number, speed: Spot, wild: number) => {
    if (isDown(cans[i])) return;
    cans[i] = {
      ...cans[i],
      mood: "flying",
      speed: { x: speed.x + (rng() - 0.5) * wild, z: speed.z - 1.2 * wild },
      rise: 2 + rng() * 1.4 * wild,
    };
    emit({ type: "canFell" });
  };

  const steps = Math.ceil(seconds / STEP);
  const each = seconds / steps;
  for (let n = 0; n < steps; n++) {
    cans.forEach((can, i) => {
      if (can.mood !== "flying") return;
      const moved = (cans[i] = moveCan(can, each));
      cans.forEach((other, j) => {
        if (other.mood !== "standing") return;
        const away = Math.hypot(other.x - moved.x, other.height - moved.height, other.z - moved.z);
        if (away < CAN_RADIUS * 2.1) knock(j, { x: moved.speed.x * 0.6, z: moved.speed.z * 0.6 - 0.3 }, 0.5);
      });
    });
    cans.forEach((can, i) => {
      if (can.mood === "standing" && HELD_BY[i].some((j) => cans[j].mood !== "standing")) knock(i, { x: (rng() - 0.5) * 1.2, z: -0.5 }, 0.5);
    });
    tosses = tosses.map((old) => {
      let ball = moveToss(old, each);
      cans.forEach((can, i) => {
        if (isDown(can) || ball.hit.includes(i)) return;
        const near = Math.hypot(can.x - ball.x, can.z - ball.z) < CAN_RADIUS + BALL_RADIUS;
        if (!near || Math.abs(can.height - ball.height) >= CAN_HEIGHT / 2 + BALL_RADIUS) return;
        const { x, z } = ball.speed;
        emit({ type: "canHit" });
        knock(i, { x: x * 0.45, z: z * 0.45 }, 1);
        ball = { ...ball, hit: [...ball.hit, i], speed: { x: x * 0.6, z: z * 0.6 } };
      });
      return ball;
    });
  }
  return { cans, tosses: tosses.filter((t) => t.left > 0) };
}

/** Lying somewhere lower than the shelf, where nothing moves it again. */
const isDown = (can: Can): boolean => can.mood === "lying" && can.height < SHELF.height;

/** The height of what is under a spot: the shelf, or the floor. */
function floorAt(x: number, z: number, height: number): number {
  const over = Math.abs(x - SHELF.x) < SHELF.width / 2 && Math.abs(z - SHELF.z) < SHELF.depth / 2;
  return over && height > SHELF.height - 0.02 ? SHELF.height : 0;
}

const fall = <M extends Moving>(thing: M, seconds: number): M => {
  const rise = thing.rise - GRAVITY * seconds;
  return { ...thing, rise, x: thing.x + thing.speed.x * seconds, z: thing.z + thing.speed.z * seconds, height: thing.height + rise * seconds };
};

function moveCan(can: Can, seconds: number): Can {
  let { x, z, height, rise, speed } = fall(can, seconds);
  if (z < CAN_WALL) {
    z = CAN_WALL;
    speed = { x: speed.x, z: speed.z * -0.3 };
  }
  const lowest = floorAt(x, z, height) + CAN_RADIUS;
  if (height > lowest) return { mood: "flying", x, z, height, rise, speed };
  rise *= -0.3;
  speed = { x: speed.x * 0.55, z: speed.z * 0.55 };
  const stopped = Math.abs(rise) < 0.6 && Math.hypot(speed.x, speed.z) < 0.4;
  return stopped ? { mood: "lying", x, z, height: lowest, ...STILL } : { mood: "flying", x, z, height: lowest, rise, speed };
}

function moveToss(toss: Toss, seconds: number): Toss {
  let { x, z, height, rise, speed, left } = fall(toss, seconds);
  left -= seconds;
  if (z < WALL) {
    z = WALL;
    speed = { x: speed.x * 0.5, z: speed.z * -0.3 };
  }
  const lowest = floorAt(x, z, height) + BALL_RADIUS;
  if (height < lowest) {
    height = lowest;
    rise = Math.abs(rise) * 0.4;
    speed = { x: speed.x * 0.6, z: speed.z * 0.6 };
    if (rise < 0.3) left = Math.min(left, ROLL_SECONDS);
  }
  return { ...toss, x, z, height, rise, speed, left };
}
