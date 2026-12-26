// Where buildings stand, and the ways in at their front doors.

import type { Exit, PlaceId, Spot, Stance } from "./types";

export interface House {
  /** Its north-west corner, in whole squares. */
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  /** How high its walls are. */
  readonly height: number;
  /** Which way its front door looks. Only a door to the south can be seen,
   *  so only those lead inside. */
  readonly front: "north" | "south";
}

/** How far in front of the wall the way in is, and where Leo stands when he
 *  comes out. */
const DOOR_AHEAD = 0.35;
const OUTSIDE_AHEAD = 1.4;

/** The middle of the way in. */
export const doorOf = (h: House): Spot => ({ x: h.x + h.width / 2, z: h.z + h.depth + DOOR_AHEAD });

/** Where Leo stands when he comes out. */
export const outsideOf = (h: House): Stance => ({ x: h.x + h.width / 2, z: h.z + h.depth + OUTSIDE_AHEAD, face: 0 });

/** The way into a building with a room inside. */
export const wayInto = (h: House, to: PlaceId, arrive: Stance): Exit => ({ kind: "door", ...doorOf(h), to, arrive });
