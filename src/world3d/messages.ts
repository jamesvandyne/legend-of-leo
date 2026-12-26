// What the 3D world says at the top of the picture when something happens.

import type { Bilingual } from "../text";
import { strings3d } from "../text/world3d";
import type { FoeKind, World3dEvent, World3dState } from "./rules";

/** The message for an event, or null if it has none. */
export function messageFor3d(event: World3dEvent, state: World3dState): Bilingual | null {
  switch (event.type) {
    case "arrived":
      return state.place.name;
    case "cleared":
      return strings3d.allBeaten;
    case "foeMet":
      return event.kind === "dokka" ? strings3d.dokkaAppears : null;
    case "bossArrived":
      if (event.kind === "cobra" && !event.again) return strings3d.desert.cobraRises;
      return (event.again ? strings3d.bossIsBack : strings3d.bossAppears)(bossName(event.kind));
    case "bossBeaten":
      return strings3d.bossBeaten(bossName(event.kind));
    case "rested":
      return event.nap ? strings3d.nap : strings3d.rested;
    case "fairStarted":
      return event.game === "whack" ? strings3d.fair.readyGo : strings3d.fair.lineUp;
    case "ate":
      return strings3d.ate(event.snack, event.healed);
    case "biteOver":
      return strings3d.desert.biteOver[event.end](event.fact);
    case "pricked":
      return strings3d.desert.ouch;
    case "mounted":
      return strings3d.desert.riding;
    case "dismounted":
      return strings3d.desert.hopOff;
    default:
      return null;
  }
}

/** A monster's name in a battle. */
export function foeName(kind: FoeKind): Bilingual {
  const { battle } = strings3d;
  if (kind === "slimeKing" || kind === "cobra") return bossName(kind);
  return battle[kind];
}

const BOSS_NAMES: Partial<Record<FoeKind, Bilingual>> = { slimeKing: strings3d.slimeKing, cobra: strings3d.desert.cobra };

export function bossName(kind: FoeKind): Bilingual {
  const name = BOSS_NAMES[kind];
  if (!name) throw new Error(`No name for the boss "${kind}"`);
  return name;
}
