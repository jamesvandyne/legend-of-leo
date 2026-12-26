// How every place looks.

import type { Place, PlaceId } from "../../rules";
import type { PlaceView } from "../types";
import { drawForest } from "./forest";
import { drawHome } from "./home";
import { drawTown } from "./town";

const DRAW: Partial<Record<PlaceId, (place: Place) => PlaceView>> = {
  forest: drawForest,
  home: drawHome,
  town: drawTown,
};

export function drawPlace(place: Place): PlaceView {
  const draw = DRAW[place.id];
  if (!draw) throw new Error(`No look for the 3D place "${place.id}"`);
  return draw(place);
}
