// The rules of the 3D world. No DOM and no three.js, and time and
// randomness are passed in, so all of it can be tested. The view draws the
// state and plays the events.

import type { Rng } from "../../rng";
import { stepLost } from "./again";
import { stepDrops } from "./drops";
import { stepFoes, stepRoom } from "./foes";
import { MAX_HALVES } from "./hearts";
import { NOTHING_HERE } from "./here";
import { getPlace } from "./places";
import { stepSword } from "./sword";
import { stepStations, stepTravel } from "./travel";
import type { Input, Place, PlaceId, Stance, Step, World3dEvent, World3dState } from "./types";
import { stepWalk } from "./walk";

export { nearestFoe, type Foe, type FoeKind } from "./foes";
export type { WorldMap } from "./map";
export * from "./types";
export { goTo, stationNear } from "./travel";

/** The longest a single step may be, in seconds, so nothing skips past a
 *  corner after a slow frame. */
const LONGEST_STEP = 0.05;

/** Played in this order every step. */
const STEPS: readonly Step[] = [stepRoom, stepStations, stepWalk, stepSword, stepFoes, stepDrops, stepTravel];

/** Leo at the start of a place, or at a spot in it. */
export function createWorld3d(where: PlaceId | Place = "forest", at?: Stance): World3dState {
  const place = typeof where === "string" ? getPlace(where) : where;
  return {
    place,
    leo: {
      ...(at ?? { ...place.map.start, face: place.camera ? Math.PI : 0 }),
      height: 0,
      rise: 0,
      walking: false,
      halves: MAX_HALVES,
      safe: 0,
      push: { x: 0, z: 0 },
      busy: null,
      swing: null,
    },
    exitsOpen: false,
    lost: false,
    lostFor: 0,
    here: NOTHING_HERE,
    away: {},
    gems: 0,
    nextId: 1,
  };
}

/** The world `seconds` later. */
export function stepWorld3d(
  world: World3dState,
  input: Input,
  seconds: number,
  rng: Rng = Math.random,
): { state: World3dState; events: World3dEvent[] } {
  const events: World3dEvent[] = [];
  const emit = (event: World3dEvent) => void events.push(event);
  let state = world;
  let now = input;
  for (let left = seconds; left > 1e-9; left -= LONGEST_STEP) {
    const step = Math.min(left, LONGEST_STEP);
    if (state.lost) state = stepLost(state, now, step, emit, rng);
    else for (const play of STEPS) if (!state.lost) state = play(state, now, step, emit, rng);
    // A press counts once.
    now = { ...now, jump: false, swing: false, grab: false };
  }
  return { state, events };
}
