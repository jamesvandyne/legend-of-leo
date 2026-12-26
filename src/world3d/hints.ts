// What the grab button does where Leo is.

import type { Bilingual } from "../text";
import { strings3d } from "../text/world3d";
import { isSwimming, looseNear, stationNear, type World3dState } from "./rules";
import { canToss } from "./rules/cans";
import { ballNear, holdsBall } from "./rules/ball";

export function hintFor(state: World3dState): Bilingual | null {
  const { leo, lost } = state;
  if (state.sleep) return strings3d.getUp;
  if (state.ride) return state.ride.kind === "slide" ? null : strings3d.getOff;
  if (leo.busy === "throwing") return state.fair?.round.game === "cans" && canToss(state.fair.round) ? strings3d.throwBall : null;
  if (leo.busy || lost || isSwimming(leo)) return null;
  if (holdsBall(state)) return strings3d.throwBall;
  if (leo.carry) return strings3d.throwIt;
  const station = stationNear(state);
  if (station?.use.type === "snack" && state.snackWait > 0) return null;
  if (station) return station.hint;
  if (ballNear(state)) return strings3d.pickUpBall;
  return looseNear(state) ? strings3d.pickUp : null;
}
