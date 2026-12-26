// The rules of the 3D world. No DOM and no three.js, and time and
// randomness are passed in, so all of it can be tested. The view draws the
// state and plays the events.

import type { Rng } from "../../rng";
import { restingBall, stepBall } from "./ball";
import { MAX_HALVES } from "./hearts";
import { getPlace } from "./places";
import { stepSleep } from "./sleep";
import { stepSnack } from "./snack";
import { stepStations, stepTravel } from "./travel";
import type { Input, Place, PlaceId, Stance, Step, World3dEvent, World3dState } from "./types";
import { stepWalk } from "./walk";

export type { WorldMap } from "./map";
export * from "./types";
export { goTo, stationNear } from "./travel";

/** The longest a single step may be, in seconds, so nothing skips past a
 *  corner after a slow frame. */
const LONGEST_STEP = 0.05;

/** Played in this order every step. */
const STEPS: readonly Step[] = [stepStations, stepBall, stepWalk, stepSleep, stepSnack, stepTravel];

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
    },
    exitsOpen: false,
    lost: false,
    ball: restingBall(place),
    sleep: null,
    snackWait: 0,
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
    for (const play of STEPS) state = play(state, now, step, emit, rng);
    // A press counts once.
    now = { ...now, jump: false, swing: false, grab: false };
  }
  return { state, events };
}
