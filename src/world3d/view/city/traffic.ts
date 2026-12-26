// How the city's traffic moves. Drivers stop for Leo and can't hurt him, so
// this is only for show and the rules don't know about it. No three.js here,
// so it can be tested.

import type { Spot, WorldMap } from "../../rules";
import { STREETS_EAST, STREETS_SOUTH } from "../../rules/places/city";

/** One side of a street, which everyone on it drives the same way along. */
export interface Lane {
  readonly along: "x" | "z";
  /** The middle of the lane, across the street. */
  readonly across: number;
  readonly heading: 1 | -1;
  readonly length: number;
  /** Where the front of a car waits at each crossing, and where it is past it. */
  readonly crossings: readonly { readonly stop: number; readonly past: number }[];
}

export interface Car {
  readonly lane: Lane;
  /** How far along the lane its middle is. */
  readonly at: number;
  readonly speed: number;
}

export type Signal = "go" | "slow" | "stop";

const SPEED = 3.2;
/** Half as long as a car is. */
const NOSE = 0.7;
/** From the edge of a street to its nearest lane's middle. */
const LANE_IN = 0.85;
/** How far ahead drivers look for someone in the road, and for the next car. */
const LOOK_AHEAD = 2.1;
const CAR_AHEAD = 2.1;
const GO_SECONDS = 4.5;
const SLOW_SECONDS = 2;
const HALF_CYCLE = GO_SECONDS + SLOW_SECONDS;

/** What the lights say, at a time, to those driving along x or z. One way
 *  always stops while the other goes. */
export function signalAt(time: number, along: Lane["along"]): Signal {
  const t = (time + (along === "x" ? HALF_CYCLE : 0)) % (HALF_CYCLE * 2);
  return t < GO_SECONDS ? "go" : t < HALF_CYCLE ? "slow" : "stop";
}

export function cityLanes(map: WorldMap): Lane[] {
  const lanes = (along: Lane["along"], streets: typeof STREETS_EAST | typeof STREETS_SOUTH, length: number): Lane[] => {
    const crossed = along === "x" ? STREETS_SOUTH : STREETS_EAST;
    // The first lane of a street going east heads east, and of one going
    // south heads north: they keep left, as in Japan.
    const first = along === "x" ? 1 : -1;
    return streets.flatMap(([a, b]) =>
      ([[a + LANE_IN, first], [b + 1 - LANE_IN, -first]] as const).map(([across, heading]): Lane => ({
        along,
        across,
        heading: heading as 1 | -1,
        length,
        // A crossing has the other street and a zebra crossing each side.
        crossings: crossed.map(([c, d]) => (heading === 1 ? { stop: c - 1, past: d + 2 } : { stop: d + 2, past: c - 1 })),
      })),
    );
  };
  return [...lanes("x", STREETS_EAST, map.width), ...lanes("z", STREETS_SOUTH, map.depth)];
}

/** Cars spread along every lane, none of them on a crossing. */
export function parkCars(lanes: readonly Lane[]): Car[] {
  return lanes.flatMap((lane, i) => {
    const count = lane.along === "x" ? 3 : 2;
    return Array.from({ length: count }, (_, k): Car => {
      const at = 2 + ((k + 0.5) / count) * (lane.length - 4) + ((i * 0.7) % 3);
      const on = lane.crossings.find(({ stop, past }) => at > Math.min(stop, past) - NOSE && at < Math.max(stop, past) + NOSE);
      return { lane, at: on ? on.stop - (NOSE + 0.1) * lane.heading : at, speed: 0 };
    });
  });
}

/** Everyone a moment later. They stop for the lights, for each other, and
 *  for anyone in `walkers` who is in front of them. */
export function driveCars(cars: readonly Car[], seconds: number, time: number, walkers: readonly Spot[]): Car[] {
  const step = Math.min(seconds, 0.05);
  return cars.map((car) => {
    const { lane, at, speed } = car;
    const { along, across, heading, length, crossings } = lane;
    const ahead = (spot: number) => (spot - at) * heading;
    const blocked =
      walkers.some((w) => {
        const far = ahead(w[along]);
        return far > -NOSE && far < LOOK_AHEAD && Math.abs(w[along === "x" ? "z" : "x"] - across) < 0.85;
      }) ||
      (signalAt(time, along) !== "go" &&
        crossings.some(({ stop }) => {
          const far = ahead(stop) - NOSE;
          return far >= 0 && far < 0.6;
        })) ||
      cars.some((other) => {
        if (other.lane !== lane || other === car) return false;
        // The lane is a ring: the last car follows the first.
        const far = (ahead(other.at) + length) % length;
        return far > 0 && far < CAR_AHEAD;
      });
    const now = speed + ((blocked ? 0 : SPEED) - speed) * Math.min(1, step * (blocked ? 6 : 1.5));
    let next = at + now * heading * step;
    // Out behind the buildings at one end, and back in at the other.
    if (next > length - 1) next = 1;
    if (next < 1) next = length - 1;
    return { lane, at: next, speed: now };
  });
}
