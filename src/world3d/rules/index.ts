// The rules of the 3D world: where Leo is and what he does. No DOM and no
// three.js, and time is passed in, so all of it can be tested. The view
// draws the state and plays the events.

import { fits, type WorldMap } from "./map";

export { forestMap, type Spot, type WorldMap } from "./map";

/** What the player asks for, from the keyboard or a touch screen. */
export interface Input {
  /** How far to go east and south, each from -1 to 1. */
  readonly x: number;
  readonly z: number;
  /** Whether jump was pressed since the last step. */
  readonly jump: boolean;
}

export interface Leo {
  readonly x: number;
  readonly z: number;
  /** The way he faces, in radians: 0 is south and a quarter turn is east. */
  readonly face: number;
  /** How high he is above the ground, and how fast he is rising. */
  readonly height: number;
  readonly rise: number;
  readonly walking: boolean;
}

export interface World3dState {
  readonly map: WorldMap;
  readonly leo: Leo;
}

export type World3dEvent = { readonly type: "jumped" } | { readonly type: "landed" };

/** Half as wide as Leo is, in squares. */
export const LEO_RADIUS = 0.28;
/** Squares a second. */
export const WALK_SPEED = 4.2;
const TURN_SPEED = 16;
const JUMP_SPEED = 7.2;
const GRAVITY = 22;
/** A stick held this little doesn't count. */
const DEAD_ZONE = 0.15;
/** The longest a single step may be, in seconds, so he never skips past
 *  a corner after a slow frame. */
const LONGEST_STEP = 0.05;

export function createWorld3d(map: WorldMap): World3dState {
  return { map, leo: { ...map.start, face: 0, height: 0, rise: 0, walking: false } };
}

/** The world `seconds` later. */
export function stepWorld3d(
  state: World3dState,
  input: Input,
  seconds: number,
): { state: World3dState; events: World3dEvent[] } {
  const events: World3dEvent[] = [];
  let { leo } = state;
  let { jump } = input;
  for (let left = seconds; left > 1e-9; left -= LONGEST_STEP) {
    leo = stepLeo(state.map, leo, { ...input, jump }, Math.min(left, LONGEST_STEP), events);
    jump = false;
  }
  return { state: { ...state, leo }, events };
}

function stepLeo(map: WorldMap, leo: Leo, input: Input, seconds: number, events: World3dEvent[]): Leo {
  const push = Math.hypot(input.x, input.z);
  const walking = push > DEAD_ZONE;
  let { x, z, face, height, rise } = leo;
  if (walking) {
    // Going diagonally is no faster.
    const speed = (WALK_SPEED * seconds) / Math.max(1, push);
    // One way at a time, so he slides along what he walks into.
    if (fits(map, x + input.x * speed, z, LEO_RADIUS)) x += input.x * speed;
    if (fits(map, x, z + input.z * speed, LEO_RADIUS)) z += input.z * speed;
    face += turnTo(face, Math.atan2(input.x, input.z)) * Math.min(1, seconds * TURN_SPEED);
  }
  if (input.jump && height === 0) {
    rise = JUMP_SPEED;
    events.push({ type: "jumped" });
  }
  if (height > 0 || rise > 0) {
    rise -= GRAVITY * seconds;
    height += rise * seconds;
    if (height <= 0) {
      height = rise = 0;
      events.push({ type: "landed" });
    }
  }
  return { x, z, face, height, rise, walking };
}

/** The shorter way round from one direction to another. */
function turnTo(from: number, to: number): number {
  const turn = (to - from) % (2 * Math.PI);
  return turn > Math.PI ? turn - 2 * Math.PI : turn < -Math.PI ? turn + 2 * Math.PI : turn;
}
