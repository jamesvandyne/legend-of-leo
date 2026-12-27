// The rules of the 3D world. No DOM and no three.js, and time and
// randomness are passed in, so all of it can be tested. The view draws the
// state and plays the events.

import type { Rng } from "../../rng";
import { stepDanger } from "./danger";
import { stepLost } from "./again";
import { stepBattle, stepProwl, FIRST_BATTLE } from "./battle";
import { stepBite } from "./bite";
import { stepBlobs } from "./blobs";
import { stepCarry } from "./carry";
import { stepDrops } from "./drops";
import { stepFair } from "./fair";
import { stepFoes, stepRoom } from "./foes";
import { restingBall, stepBall } from "./ball";
import { MAX_HALVES } from "./hearts";
import { NOTHING_HERE } from "./here";
import { getPlace } from "./places";
import { sophieBeside, stepSophie } from "./sophie";
import { stepCactus } from "./cactus";
import { stepCamels } from "./camels";
import { stepWeeds } from "./weeds";
import { stepRides } from "./rides";
import { stepSophieJobs } from "./sophieJobs";
import { stepShield } from "./shield";
import { stepSword } from "./sword";
import { stepSleep } from "./sleep";
import { stepSnack } from "./snack";
import { stepTalk } from "./talk";
import { stepStations, stepTravel } from "./travel";
import type { Input, Place, PlaceId, Stance, Step, World3dEvent, World3dState } from "./types";
import { stepWalk } from "./walk";
import { stepWater } from "./water";

export { aimTarget, looseNear, type Carry } from "./carry";
export { bossOf, nearestFoe, type Foe, type FoeKind } from "./foes";
export type { WorldMap } from "./map";
export * from "./types";
export { steadySpot, type RideKind } from "./rides";
export { SWIMMING, tellSophie, type Sophie, type SophieTask } from "./sophie";
export { goTo, stationNear } from "./travel";
export { isSwimming } from "./water";

/** The longest a single step may be, in seconds, so nothing skips past a
 *  corner after a slow frame. */
const LONGEST_STEP = 0.05;

/** Played in this order every step. */
const STEPS: readonly Step[] = [
  stepRoom,
  stepFair,
  stepStations,
  stepShield,
  stepWalk,
  stepWater,
  stepCactus,
  stepCamels,
  stepWeeds,
  // Before the ball and rocks, so the press that throws one isn't a swing too.
  stepSword,
  stepBall,
  stepCarry,
  stepFoes,
  stepBlobs,
  stepDrops,
  stepSleep,
  stepRides,
  stepSnack,
  stepTravel,
  stepProwl,
  stepTalk,
  stepSophieJobs,
  stepSophie,
  stepDanger,
];

/** Leo at the start of a place, or at a spot in it. */
export function createWorld3d(where: PlaceId | Place = "forest", at?: Stance): World3dState {
  const place = typeof where === "string" ? getPlace(where) : where;
  const stance = at ?? { ...place.map.start, face: place.camera ? Math.PI : 0 };
  return {
    player: { grades: [1], calm: false },
    place,
    leo: {
      ...stance,
      height: 0,
      rise: 0,
      walking: false,
      halves: MAX_HALVES,
      safe: 0,
      push: { x: 0, z: 0 },
      busy: null,
      mount: null,
      swing: null,
      shield: false,
      carry: null,
      swim: 0,
    },
    sophie: sophieBeside(place.map, stance),
    exitsOpen: false,
    danger: 0,
    lost: false,
    lostFor: 0,
    here: NOTHING_HERE,
    away: {},
    gems: 0,
    nextId: 1,
    ball: restingBall(place),
    sleep: null,
    ride: null,
    sophieRide: null,
    snackWait: 0,
    prickWait: 0,
    bite: null,
    factsAsked: [],
    kanjiAsked: [],
    battle: null,
    prowl: { left: FIRST_BATTLE, from: { x: stance.x, z: stance.z } },
    talking: [],
    fair: null,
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
    else if (state.bite) state = stepBite(state, now, step, emit, rng);
    else if (state.battle) state = stepBattle(state, now, step, emit, rng);
    else for (const play of STEPS) if (!state.lost && !state.bite && !state.battle) state = play(state, now, step, emit, rng);
    // A press counts once.
    now = { ...now, jump: false, swing: false, grab: false, answer: undefined };
  }
  return { state, events };
}
