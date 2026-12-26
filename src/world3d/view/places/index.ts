// How every place looks.

import type { Place, PlaceId } from "../../rules";
import type { PlaceView } from "../types";
import { drawBakery } from "./bakery";
import { drawCafe } from "./cafe";
import { drawForest } from "./forest";
import { drawHome } from "./home";
import { drawSchool } from "./school";
import { drawTown } from "./town";
import { drawWorkshop } from "./workshop";

const DRAW: Partial<Record<PlaceId, (place: Place) => PlaceView>> = {
  forest: drawForest,
  home: drawHome,
  town: drawTown,
  bakery: drawBakery,
  workshop: drawWorkshop,
  school: drawSchool,
  cafe: drawCafe,
};

export function drawPlace(place: Place): PlaceView {
  const draw = DRAW[place.id];
  if (!draw) throw new Error(`No look for the 3D place "${place.id}"`);
  return draw(place);
}
