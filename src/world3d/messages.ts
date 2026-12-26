// What the 3D world says at the top of the picture when something happens.

import type { Bilingual } from "../text";
import { strings3d } from "../text/world3d";
import type { World3dEvent, World3dState } from "./rules";

/** The message for an event, or null if it has none. */
export function messageFor3d(event: World3dEvent, state: World3dState): Bilingual | null {
  switch (event.type) {
    case "arrived":
      return state.place.name;
    case "rested":
      return event.nap ? strings3d.nap : strings3d.rested;
    case "ate":
      return strings3d.ate(event.snack, event.healed);
    default:
      return null;
  }
}
