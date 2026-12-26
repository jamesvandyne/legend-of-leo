// The playground's rides: Leo gets on one, and Sophie comes along. How a
// ride moves depends only on how long someone has been on it, so where they
// sit and what is drawn always agree.

import { dogBringsBall } from "./ball";
import { MERRY, SEESAW, SLIDE, SWINGS } from "./places/playground";
import { tellSophie } from "./sophie";
import type { Emit, Spot, Stance, Step, World3dState } from "./types";

export type RideKind = "slide" | "swing" | "seesaw" | "merry";

/** What Leo is on, while `leo.busy` is "riding". */
export interface Ride {
  readonly kind: RideKind;
  /** Seconds since he got on. */
  readonly time: number;
  /** Where he stood when he got on. He gets off there too, except at the
   *  bottom of the slide. */
  readonly from: Stance;
  /** The stick he walked up with is still held, so it doesn't get him off yet. */
  readonly stillHeld: boolean;
}

/** What Sophie is on or on her way to. */
export interface SophieRide {
  readonly kind: RideKind;
  /** Seconds since she got on, or null until she has. */
  readonly time: number | null;
}

/** Someone's place on a ride: their feet, how high, and how far they are
 *  tipped forwards, in radians. */
export interface Seat extends Stance {
  readonly height: number;
  readonly lean: number;
}

/** Presses before this don't get him off, so the one that got him on can't. */
const SETTLE = 0.4;
/** How far the stick has to be pushed to get him off. */
const GET_OFF_PUSH = 0.6;
/** Up the ladder, and down the chute. */
const CLIMB_SECONDS = 0.8;
/** Leo sits down at the top just before, as there is no room to stand under the roof. */
export const SITS_DOWN = 0.58;
const SLIDE_SECONDS = 1.6;
/** Leo gets this far up the ladder before Sophie comes after him. */
const SOPHIE_WAITS = 0.4;
const SLIDE_END: Stance = { x: 38.5, z: SLIDE.z, face: Math.PI / 2 };

/** How far Leo's feet are under what he sits on. On something wide his cloak
 *  is under him. */
const SIT = 0.385;
const SIT_ON_CLOAK = 0.3;

/** Where Sophie gets on, and off again unless it is the slide. */
const SOPHIE_BY: Readonly<Record<RideKind, Spot>> = {
  slide: { x: 34.5, z: 13.5 },
  swing: { x: 45.9, z: 14.5 },
  seesaw: { x: 38.3, z: 18.6 },
  merry: { x: 46.9, z: 19.5 },
};
/** Beside Leo. */
const SOPHIE_SLIDE_END: Spot = { x: 38.7, z: 14.35 };

/** How far forward a swing is after some seconds, in radians. */
export const swingAngle = (who: "leo" | "sophie", time: number): number =>
  who === "leo" ? -Math.sin(time * 2.4) * Math.min(0.95, time * 0.35) : -Math.sin(time * 2.4 + 0.9) * Math.min(0.85, time * 0.33);

/** How far Leo's end of the seesaw is down, in radians. */
export const seesawTilt = (time: number): number => Math.sin(time * 2.6) * 0.3;

/** How far round the merry-go-round is, in radians. Leo gets on at 0, to the south. */
export const merryTurn = (time: number): number => time * 2.2;

/** How high the chute is under a spot. */
const chuteHeight = (x: number): number => SLIDE.chute.height + 0.035 - (x - SLIDE.chute.x) * Math.tan(SLIDE.chute.slope);

/** Sitting with his bottom at a spot. */
function sitting({ x, z, face, height, lean }: Seat, sit = SIT): Seat {
  const back = Math.sin(lean) * sit;
  return { x: x - Math.sin(face) * back, z: z - Math.cos(face) * back, face, height: height - Math.cos(lean) * sit, lean };
}

/** Up the ladder, then down the chute. */
function onSlide(time: number): Seat & { readonly climbing: boolean } {
  const at = { z: SLIDE.z, face: Math.PI / 2 };
  const up = time / CLIMB_SECONDS;
  if (up < 1) return { ...at, x: 34.65 + up * (SLIDE.top.x - 34.65), height: up * SLIDE.top.height, lean: 0, climbing: true };
  const down = Math.min(1, (time - CLIMB_SECONDS) / (SLIDE_SECONDS - CLIMB_SECONDS));
  const x = 35.4 + down * down * 2.75;
  return { ...at, x, height: chuteHeight(x), lean: SLIDE.chute.slope, climbing: false };
}

/** Where Leo is on a ride. */
export function leoSeat(kind: RideKind, time: number): Seat {
  switch (kind) {
    case "slide": {
      const at = onSlide(time);
      if (!at.climbing) return sitting({ ...at, lean: 0 }, SIT_ON_CLOAK);
      return { ...at, height: Math.min(at.height, SLIDE.top.height - SIT_ON_CLOAK) };
    }
    case "swing": {
      const angle = swingAngle("leo", time);
      const { z, bar, rope } = SWINGS;
      return sitting({ x: SWINGS.x[0], z: z + Math.sin(angle) * rope, face: 0, height: bar - Math.cos(angle) * rope, lean: -angle });
    }
    case "seesaw": {
      const tilt = seesawTilt(time);
      const { x, z, height, arm } = SEESAW;
      return sitting({ x: x - Math.cos(tilt) * arm, z, face: Math.PI / 2, height: height + 0.065 - Math.sin(tilt) * arm, lean: -tilt });
    }
    case "merry": {
      const turn = merryTurn(time);
      return sitting({ x: MERRY.x + Math.sin(turn) * 0.62, z: MERRY.z + Math.cos(turn) * 0.62, face: turn + Math.PI / 2, height: MERRY.height, lean: 0 }, SIT_ON_CLOAK);
    }
  }
}

/** Where Sophie is on a ride: `time` is hers and `leoTime` his, for what
 *  they share. */
function sophieSeat(kind: RideKind, time: number, leoTime: number): Seat {
  switch (kind) {
    case "slide": {
      const at = onSlide(time);
      return at.climbing ? { ...at, lean: -0.5 } : at;
    }
    case "swing": {
      const angle = swingAngle("sophie", time);
      const rope = SWINGS.rope - 0.03;
      return { x: SWINGS.x[1], z: SWINGS.z + Math.sin(angle) * rope, face: 0, height: SWINGS.bar - Math.cos(angle) * rope, lean: -angle };
    }
    case "seesaw": {
      const tilt = seesawTilt(leoTime);
      const { x, z, height, arm } = SEESAW;
      return { x: x + Math.cos(tilt) * arm, z, face: -Math.PI / 2, height: height + 0.035 + Math.sin(tilt) * arm, lean: tilt };
    }
    case "merry": {
      const across = merryTurn(leoTime) + Math.PI;
      return { x: MERRY.x + Math.sin(across) * 0.6, z: MERRY.z + Math.cos(across) * 0.6, face: across + Math.PI / 2, height: MERRY.height + 0.01, lean: 0 };
    }
  }
}

/** Where the camera looks when it shouldn't sway: at Leo, but on something
 *  that goes to and fro or round, at where he got on. */
export const steadySpot = ({ leo, ride }: World3dState): Spot => (ride && ride.kind !== "slide" ? ride.from : leo);

export function getOn(world: World3dState, kind: RideKind, emit: Emit): World3dState {
  const { x, z, face } = world.leo;
  emit({ type: "gotOn", ride: kind });
  return seated({ ...world, leo: { ...world.leo, rise: 0, push: { x: 0, z: 0 }, busy: "riding" } }, { kind, time: 0, from: { x, z, face }, stillHeld: true });
}

function seated(world: World3dState, ride: Ride): World3dState {
  const { x, z, face, height } = leoSeat(ride.kind, ride.time);
  return { ...world, ride, leo: { ...world.leo, x, z, face, height } };
}

const getOff = (world: World3dState, at: Stance): World3dState => ({
  ...world,
  ride: null,
  leo: { ...world.leo, x: at.x, z: at.z, face: at.face, height: 0, rise: 0, busy: null },
});

/** After everything else that listens for a press, so the one that gets him
 *  off doesn't do anything more. */
export const stepRides: Step = (world, input, seconds, emit, rng) => {
  const { ride } = world;
  if (!ride) return stepSophieRide(world, input, seconds, emit, rng);
  const time = ride.time + seconds;
  let next: World3dState;
  if (ride.kind === "slide") {
    if (ride.time < CLIMB_SECONDS && time >= CLIMB_SECONDS) emit({ type: "whee" });
    if (time >= SLIDE_SECONDS) {
      emit({ type: "landed" });
      next = getOff(world, SLIDE_END);
    } else next = seated(world, { ...ride, time });
  } else {
    const pushed = Math.hypot(input.x, input.z) > GET_OFF_PUSH;
    const stillHeld = ride.stillHeld && pushed;
    const wantsOff = input.jump || input.swing || input.grab || (pushed && !stillHeld);
    next = wantsOff && time > SETTLE ? getOff(world, ride.from) : seated(world, { ...ride, time, stillHeld });
  }
  return stepSophieRide(next, input, seconds, emit, rng);
};

/** Sophie gets on what Leo is on, and off when he does. Once she sets off
 *  for the slide, she goes down it whatever he does. */
const stepSophieRide: Step = (world, _input, seconds, emit) => {
  const { ride, sophie, sophieRide } = world;
  if (!sophieRide) {
    if (!ride || (ride.kind === "slide" && ride.time < SOPHIE_WAITS)) return world;
    // She can't bring the ball along.
    return tellHer(dogBringsBall(world, sophie, emit), { kind: ride.kind, time: null });
  }
  const { kind } = sophieRide;
  const isOn = sophie.there && sophie.task?.job === "ride";
  const time = isOn ? (sophieRide.time ?? 0) + seconds : null;
  if (kind === "slide" ? time !== null && time >= SLIDE_SECONDS : ride?.kind !== kind) return { ...tellSophie(world, null), sophieRide: null };
  if (kind === "slide" && time !== null && time >= CLIMB_SECONDS && time - seconds < CLIMB_SECONDS) emit({ type: "barked" });
  return tellHer(world, { kind, time });
};

function tellHer(world: World3dState, sophieRide: SophieRide): World3dState {
  const { kind, time } = sophieRide;
  const slides = kind === "slide";
  const by = slides && time !== null ? SOPHIE_SLIDE_END : SOPHIE_BY[kind];
  const seat = sophieSeat(kind, time ?? 0, world.ride?.time ?? 0);
  return tellSophie({ ...world, sophieRide }, { type: "seat", job: "ride", by, quiet: slides, ...seat });
}
