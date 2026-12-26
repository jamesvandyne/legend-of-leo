// The playground in Maple Town's park: where each ride is and how big it is.
// The rules move Leo and Sophie by it, and the view draws it. Heights are
// above the ground.

import type { RideKind } from "../rides";
import { strings3d } from "../../../text/world3d";
import type { Spot, Station } from "../types";

export const SLIDE = {
  z: 13.5,
  /** The platform at the top of the ladder. */
  top: { x: 35.25, height: 1.39 },
  /** The middle of the chute, how long it is, and how steep. */
  chute: { x: 36.8, height: 0.78, length: 2.85, slope: Math.atan2(1.15, 2.6) },
} as const;

/** They hang from a bar, and swing north and south. Leo's is the first. */
export const SWINGS = { x: [45.1, 45.9], z: 13.5, bar: 2.1, rope: 1.55 } as const;

/** Its board lies east to west. Leo's end is the west one. */
export const SEESAW = { x: 36.5, z: 18.5, height: 0.45, arm: 1.05 } as const;

export const MERRY = { x: 46, z: 18, radius: 0.95, height: 0.29 } as const;

/** Leo can walk in it. */
export const SANDBOX: Spot = { x: 36.5, z: 16 };

/** The squares the rides stand on. */
export const RIDE_SQUARES = [
  [35, 13],
  [36, 13],
  [37, 13],
  [44, 13],
  [46, 13],
  [36, 18],
  [45, 17],
  [46, 17],
  [45, 18],
  [46, 18],
] as const;

/** Where the red ball is, by the fountain. */
export const PARK_BALL: Spot = { x: 39.5, z: 19.4 };

const REACH = 1;
const ride = (kind: RideKind, x: number, z: number): Station => ({
  x,
  z,
  reach: REACH,
  hint: kind === "slide" ? strings3d.slide : strings3d.ride,
  use: { type: "ride", ride: kind },
});

/** Where Leo gets on each. */
export const rideStations = (): Station[] => [
  ride("slide", 34.5, 13.5),
  ride("swing", 45.1, 14.35),
  ride("seesaw", 35, 19.25),
  ride("merry", 46, 19.4),
];
