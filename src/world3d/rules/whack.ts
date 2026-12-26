// Whack-a-Slime: slimes pop up out of nine holes, faster and faster, and Leo
// bonks them with his own sword. fair.ts starts and ends it.

import type { Rng } from "../../rng";
import { SWING_SECONDS } from "./sword";
import type { Emit, Leo, Spot, Stance } from "./types";
import { turnTo } from "./walk";

/** One of the holes, and the slime in it. */
export interface PopUp {
  readonly mood: "down" | "up" | "bonked" | "sinking";
  /** How far out it is, from 0 to 1. */
  readonly out: number;
  /** Seconds until it goes down again. */
  readonly left: number;
  readonly gold: boolean;
  /** Towards where Leo was when it came up. */
  readonly face: number;
}

export interface Whack {
  readonly game: "whack";
  /** Seconds until the round begins, and until it is over. */
  readonly ready: number;
  readonly left: number;
  readonly score: number;
  /** Seconds until the next slime. */
  readonly next: number;
  /** One for each of `HOLES`. */
  readonly slimes: readonly PopUp[];
}

const ACROSS = [2.7, 4.1, 5.5];
export const HOLES: readonly Spot[] = ACROSS.flatMap((z) => ACROSS.map((x) => ({ x, z })));
/** The middle of the mat, and where Leo stands to begin. */
export const MAT: Spot = { x: 4.1, z: 4.1 };
export const WHACK_START: Stance = { x: 4.1, z: 6.45, face: Math.PI };

export const WHACK_SECONDS = 30;
const READY_SECONDS = 1.2;
const FIRST_SLIME = 0.8;
const GOLD_CHANCE = 0.12;
const GOLD_POINTS = 3;
const POINTS_A_TICKET = 3;
/** How near and how far to the side the sword reaches. */
const REACH = 1.4;
const WIDTH = 1.6;
/** Out less than this, a slime can't be hit yet. */
const HIGH_ENOUGH = 0.45;
const RISE = 7;
const SINK = 6;
const BONKED_SECONDS = 0.25;

const DOWN: PopUp = { mood: "down", out: 0, left: 0, gold: false, face: 0 };

export const newWhack = (): Whack => ({
  game: "whack",
  ready: READY_SECONDS,
  left: WHACK_SECONDS,
  score: 0,
  next: FIRST_SLIME,
  slimes: HOLES.map(() => DOWN),
});

export const whackTickets = (score: number): number => Math.ceil(score / POINTS_A_TICKET);

export function stepWhack(whack: Whack, leo: Leo, seconds: number, emit: Emit, rng: Rng): Whack {
  if (whack.ready > 0) return { ...whack, ready: whack.ready - seconds };
  const left = Math.max(0, whack.left - seconds);
  /** How much of the round has gone, from 0 to 1. */
  const gone = 1 - left / WHACK_SECONDS;
  let { score } = whack;
  let next = whack.next - seconds;
  let slimes = whack.slimes.map((slime) => move(slime, seconds));

  if (next <= 0) {
    next = 0.85 - gone * 0.4 + rng() * 0.2;
    const empty = HOLES.map((_, i) => i).filter((i) => slimes[i].mood === "down");
    if (empty.length) {
      const pick = empty[Math.floor(rng() * empty.length)];
      const at = HOLES[pick];
      const gold = rng() < GOLD_CHANCE;
      const face = Math.atan2(leo.x - at.x, leo.z - at.z);
      slimes = slimes.map((slime, i) => (i === pick ? { mood: "up", out: 0, left: 1.35 - gone * 0.55, gold, face } : slime));
      emit({ type: "slimeUp", gold });
    }
  }

  if (leo.swing && leo.swing.time < SWING_SECONDS)
    slimes = slimes.map((slime, i) => {
      if (slime.mood !== "up" || slime.out <= HIGH_ENOUGH || !inReach(leo, HOLES[i])) return slime;
      score += slime.gold ? GOLD_POINTS : 1;
      emit({ type: "slimeWhacked", gold: slime.gold, at: HOLES[i] });
      return { ...slime, mood: "bonked", left: BONKED_SECONDS };
    });
  return { ...whack, left, score, next, slimes };
}

/** After the round, any still out go down. */
export const sinkSlimes = (whack: Whack, seconds: number): Whack => ({
  ...whack,
  slimes: whack.slimes.map((slime) => move(slime.mood === "up" ? { ...slime, mood: "sinking" } : slime, seconds)),
});

function inReach(leo: Leo, at: Spot): boolean {
  const x = at.x - leo.x;
  const z = at.z - leo.z;
  return Math.hypot(x, z) < REACH && Math.abs(turnTo(leo.face, Math.atan2(x, z))) < WIDTH;
}

function move(slime: PopUp, seconds: number): PopUp {
  if (slime.mood === "down") return slime;
  const left = slime.left - seconds;
  if (slime.mood === "up") return { ...slime, left, out: Math.min(1, slime.out + seconds * RISE), mood: left > 0 ? "up" : "sinking" };
  if (slime.mood === "bonked" && left > 0) return { ...slime, left };
  const out = slime.out - seconds * SINK;
  return out > 0 ? { ...slime, mood: "sinking", left: 0, out } : DOWN;
}
