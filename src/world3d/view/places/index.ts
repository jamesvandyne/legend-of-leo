// How every place looks.

import type { Place, PlaceId } from "../../rules";
import type { PlaceView } from "../types";
import { drawDunes, drawGlade } from "./arenas";
import { drawCity } from "./city";
import { drawBakery } from "./bakery";
import { drawCafe } from "./cafe";
import { drawArcade } from "./arcade";
import { drawDesert } from "./desert";
import { drawForest } from "./forest";
import { drawHome } from "./home";
import { drawLobby, drawSuite } from "./hotel";
import { drawSchool } from "./school";
import { drawToys } from "./toys";
import { drawTown } from "./town";
import { drawWorkshop } from "./workshop";

const DRAW: Partial<Record<PlaceId, (place: Place) => PlaceView>> = {
  forest: drawForest,
  home: drawHome,
  city: drawCity,
  lobby: drawLobby,
  suite: drawSuite,
  town: drawTown,
  bakery: drawBakery,
  workshop: drawWorkshop,
  school: drawSchool,
  cafe: drawCafe,
  arcade: drawArcade,
  desert: drawDesert,
  toys: drawToys,
  glade: drawGlade,
  dunes: drawDunes,
};

export function drawPlace(place: Place): PlaceView {
  const draw = DRAW[place.id];
  if (!draw) throw new Error(`No look for the 3D place "${place.id}"`);
  return draw(place);
}
