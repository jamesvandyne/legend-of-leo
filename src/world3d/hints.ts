// What the grab button does where Leo is.

import type { Bilingual } from "../text";
import { strings3d } from "../text/world3d";
import { stationNear, type World3dState } from "./rules";
import { ballNear, holdsBall } from "./rules/ball";

export function hintFor(state: World3dState): Bilingual | null {
  if (state.sleep) return strings3d.getUp;
  if (state.leo.busy) return null;
  if (holdsBall(state)) return strings3d.throwBall;
  const station = stationNear(state);
  if (station?.use.type === "snack" && state.snackWait > 0) return null;
  return station?.hint ?? (ballNear(state) ? strings3d.pickUpBall : null);
}
