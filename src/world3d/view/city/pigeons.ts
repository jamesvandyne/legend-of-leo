// The pigeons round the statue: they peck about, and fly off when someone
// comes near. No three.js here, so it can be tested.

import type { Rng } from "../../../rng";
import type { Spot } from "../../rules";
import { STATUE } from "../../rules/places/city";

export interface Pigeon extends Spot {
  readonly up: number;
  readonly face: number;
  readonly doing: "pecking" | "flying" | "away";
  /** Seconds since it started doing that. */
  readonly since: number;
  /** How fast it rises when flying. */
  readonly rise: number;
}

/** How far the plaza goes each way from the statue. */
const PLAZA = 4.2;
const STATUE_CLEAR = 2.8;
const SCARED = 1.7;
const FLY_SPEED = 3;
const GONE_AT = 7;
const AWAY_SECONDS = 6;

const onPlaza = ({ x, z }: Spot) =>
  Math.max(Math.abs(x - STATUE.x), Math.abs(z - STATUE.z)) < PLAZA && Math.hypot(x - STATUE.x, z - STATUE.z) > STATUE_CLEAR;

export function landPigeon(rng: Rng): Pigeon {
  let spot = { x: STATUE.x - 3.5, z: STATUE.z + 3.5 };
  for (let tries = 0; tries < 30; tries++) {
    const next = { x: STATUE.x + (rng() * 2 - 1) * PLAZA, z: STATUE.z + (rng() * 2 - 1) * PLAZA };
    if (!onPlaza(next)) continue;
    spot = next;
    break;
  }
  return { ...spot, up: 0, face: rng() * 2 * Math.PI, doing: "pecking", since: rng() * 3, rise: 0 };
}

/** A pigeon a moment later. With `calm` it stays put until it is scared. */
export function stepPigeon(pigeon: Pigeon, seconds: number, walkers: readonly Spot[], calm: boolean, rng: Rng): Pigeon {
  const step = Math.min(seconds, 0.05);
  const p = { ...pigeon, since: pigeon.since + step };
  if (p.doing === "away") return p.since > AWAY_SECONDS ? landPigeon(rng) : p;
  if (p.doing === "flying") {
    p.x += Math.sin(p.face) * FLY_SPEED * step;
    p.z += Math.cos(p.face) * FLY_SPEED * step;
    p.up += p.rise * step;
    p.rise += 0.8 * step;
    return p.up > GONE_AT ? { ...p, doing: "away", since: 0 } : p;
  }
  const scary = walkers.find((w) => Math.hypot(w.x - p.x, w.z - p.z) < SCARED);
  if (scary) {
    const away = Math.atan2(p.x - scary.x, p.z - scary.z) + rng() - 0.5;
    return { ...p, doing: "flying", since: 0, face: away, rise: 3.2 };
  }
  if (calm) return p;
  if (rng() < step * 0.5) p.face += rng() * 2 - 1;
  // A few steps now and then.
  if (Math.sin(p.since * 2.3) > 0.9) {
    const next = { x: p.x + Math.sin(p.face) * step * 0.6, z: p.z + Math.cos(p.face) * step * 0.6 };
    if (onPlaza(next)) Object.assign(p, next);
  }
  return p;
}
