// How every place looks.

import type { Place, PlaceId } from "../../rules";
import type { PlaceView } from "../types";
import { drawCity } from "./city";
import { drawForest } from "./forest";
import { drawHome } from "./home";
import { drawLobby, drawSuite } from "./hotel";

const DRAW: Partial<Record<PlaceId, (place: Place) => PlaceView>> = {
  forest: drawForest,
  home: drawHome,
  city: drawCity,
  lobby: drawLobby,
  suite: drawSuite,
};

export function drawPlace(place: Place): PlaceView {
  const draw = DRAW[place.id];
  if (!draw) throw new Error(`No look for the 3D place "${place.id}"`);
  return draw(place);
}
