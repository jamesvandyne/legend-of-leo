// How a battle is seen: Leo and the monster on a stage of its own, in place
// of where he really is. The rules only know whose turn it is, so this works
// out where everyone stands.

import type { PerspectiveCamera } from "three";
import type { World3dState } from "../rules";
import { HIT_AT } from "../rules/battle";
import { NOTHING_HERE } from "../rules/here";
import type { Foe } from "../rules/foes/types";
import { getPlace } from "../rules/places";
import { FOE_STANDS, LEO_STANDS, MIDDLE } from "../rules/places/arenas";
import { sophieBeside } from "../rules/sophie";
import { SWING_SECONDS } from "../rules/sword";

/** The picture closes on the field for this long before the stage shows. */
export const CLOSING_SECONDS = 0.6;
/** How far one goes to hit the other, where 1 is all the way. */
const LUNGE = 0.55;
const HURT_SECONDS = 0.35;

const TO_FOE = Math.atan2(FOE_STANDS.x - LEO_STANDS.x, FOE_STANDS.z - LEO_STANDS.z);
/** Leo turns a little to the camera, so his face shows. */
const LEO_FACE = TO_FOE - 0.35;

export const onStage = ({ battle }: World3dState, calm: boolean): boolean =>
  battle !== null && (calm || battle.phase !== "enter" || battle.time >= CLOSING_SECONDS);

/** There and back, from 0 to 1 to 0, between two moments. */
const there = (time: number, from: number, to: number) => (time <= from || time >= to ? 0 : Math.sin(((time - from) / (to - from)) * Math.PI));

/** The world as it is drawn: as it is, or the battle on its stage. */
export function staged(world: World3dState, calm: boolean): World3dState {
  const { battle, place, leo } = world;
  if (!battle || !place.wild || !onStage(world, calm)) return world;
  const { phase, time, question } = battle;
  const arena = getPlace(place.wild.arena);
  const leoGoes = phase === "strike" && question?.attack === "math" && !calm ? there(time, 0.1, 1) * LUNGE : 0;
  const foeGoes = phase === "hurt" && !calm ? there(time, 0.05, 0.75) * LUNGE : 0;
  const between = (k: number) => ({ x: LEO_STANDS.x + (FOE_STANDS.x - LEO_STANDS.x) * k, z: LEO_STANDS.z + (FOE_STANDS.z - LEO_STANDS.z) * k });
  const swung = time - (HIT_AT - SWING_SECONDS / 2);
  const swing = phase === "strike" && swung >= 0 && swung < SWING_SECONDS ? { time: swung, hit: [] } : null;
  const isHurt = phase === "strike" && time >= HIT_AT;
  const foe: Foe = {
    id: 0,
    kind: battle.kind,
    ...between(1 - foeGoes),
    face: TO_FOE + Math.PI + 0.35,
    hits: battle.hits,
    hurt: isHurt ? Math.max(0, HIT_AT + HURT_SECONDS - time) : 0,
    push: { x: 0, z: 0 },
    age: calm ? 0 : battle.age,
    mood: "rest",
    left: 1,
    heading: 0,
    turn: 0,
    cool: 0,
    attacks: 0,
    height: 0,
    rise: 0,
  };
  const gone = battle.hits <= 0 || phase === "won";
  const stand = { ...LEO_STANDS, face: LEO_FACE };
  return {
    ...world,
    place: arena,
    leo: { ...leo, ...stand, ...between(leoGoes), height: 0, rise: 0, walking: false, swing, swim: 0, safe: 0 },
    sophie: { ...sophieBeside(arena.map, stand), x: LEO_STANDS.x - 0.75, z: LEO_STANDS.z + 0.1, face: TO_FOE },
    here: { ...NOTHING_HERE, foes: gone ? [] : [foe] },
    ball: null,
  };
}

/** Stand behind Leo, low down, with both of them above the words. */
export function aimAtStage(camera: PerspectiveCamera): void {
  // On a narrow screen, stand further back.
  const back = Math.max(1, Math.min(2.1, 1.1 / camera.aspect));
  camera.position.set(MIDDLE.x - 0.5, 1.95 * back, MIDDLE.z + 6.2 * back);
  camera.lookAt(MIDDLE.x, -0.3, MIDDLE.z);
  camera.updateMatrixWorld();
}

