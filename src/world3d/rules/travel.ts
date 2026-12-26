// Going from place to place, and using what is near.

import { NOTHING_HERE, settled } from "./here";
import { holdsStations, startFair } from "./fair";
import type { Rng } from "../../rng";
import { holdsBall, restingBall } from "./ball";
import { getPlace } from "./places";
import { camelStation, getOff, rideCamel } from "./camels";
import { sophieBeside } from "./sophie";
import { getOn } from "./rides";
import { fallAsleep } from "./sleep";
import { eatSnack } from "./snack";
import type { Emit, Spot, Stance, Station, Step, World3dState } from "./types";

/** How near the middle of a way out Leo has to be to take it, and how far
 *  from every one before it works again. */
const EXIT_REACH = 0.55;
const EXIT_CLEAR = 1;

const distance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);

export const stepTravel: Step = (world, _input, _seconds, emit) => {
  const { leo, place } = world;
  if (leo.busy) return world;
  const near = place.exits.map((exit) => distance(leo, exit));
  if (!world.exitsOpen) return near.every((d) => d > EXIT_CLEAR) ? { ...world, exitsOpen: true } : world;
  const exit = leo.height === 0 && place.exits.find((_, i) => near[i] < EXIT_REACH);
  if (!exit) return world;
  emit({ type: "arrived", by: exit.kind });
  return goTo(world, exit.to, exit.arrive);
};

/** Leo and Sophie in another place, or somewhere else in this one, standing still. */
export function goTo(world: World3dState, id: World3dState["place"]["id"], at: Stance): World3dState {
  const { place, here } = world;
  const away = place.id === id ? world.away : { ...world.away, [place.id]: { place, here: settled(here) } };
  const there = place.id === id ? { place, here } : (away[id] ?? { place: getPlace(id), here: NOTHING_HERE });
  return {
    ...world,
    place: there.place,
    here: { ...there.here, fresh: true },
    away,
    leo: { ...world.leo, x: at.x, z: at.z, face: at.face, height: 0, rise: 0, walking: false, push: { x: 0, z: 0 }, busy: null, mount: null, swing: null, shield: false, carry: null, swim: 0 },
    sophie: sophieBeside(there.place.map, at),
    exitsOpen: false,
    danger: 0,
    ball: restingBall(there.place),
    sleep: null,
    bite: null,
    battle: null,
    ride: null,
    sophieRide: null,
    talking: [],
    fair: null,
  };
}

/** The nearest thing Leo can use from where he is, unless his hands are full
 *  or the ball is nearer. */
export function stationNear(world: World3dState): Station | null {
  const { place, leo, ball } = world;
  if (leo.carry || holdsBall(world) || holdsStations(world)) return null;
  let best = camelStation(world);
  // On a camel, the only thing to do is get off.
  if (leo.mount !== null) return best;
  for (const s of place.stations)
    if (distance(leo, s) <= s.reach && (!best || distance(leo, s) < distance(leo, best))) best = s;
  return best && ball?.state === "resting" && distance(leo, ball) <= distance(leo, best) ? null : best;
}

/** Use the station Leo is at, if he asked to. Each kind of `Use` has a line here. */
export const stepStations: Step = (world, input, _seconds, emit, rng) => {
  if (!input.grab || world.leo.busy) return world;
  const station = stationNear(world);
  return station ? useStation(world, station, emit, rng) : world;
};

function useStation(world: World3dState, station: Station, emit: Emit, rng: Rng): World3dState {
  const { use } = station;
  switch (use.type) {
    case "open":
      emit({ type: "opened", screen: use.screen });
      return world;
    case "sleep":
      return fallAsleep(world, use.bed, station, emit);
    case "ride":
      return getOn(world, use.ride, emit);
    case "snack":
      return eatSnack(world, emit, rng);
    case "mount":
      return rideCamel(world, use.camel, emit);
    case "dismount":
      return getOff(world, emit);
    case "play":
      return startFair(world, use.game, emit);
  }
}
