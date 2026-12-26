// How every place looks.

import type { Place, PlaceId } from "../../rules";
import type { PlaceView } from "../types";
import { drawArcade } from "./arcade";
import { drawForest } from "./forest";
import { drawHome } from "./home";

const DRAW: Partial<Record<PlaceId, (place: Place) => PlaceView>> = {
  forest: drawForest,
  home: drawHome,
  arcade: drawArcade,
};

export function drawPlace(place: Place): PlaceView {
  const draw = DRAW[place.id];
  if (!draw) throw new Error(`No look for the 3D place "${place.id}"`);
  return draw(place);
}
