// Every place in the 3D world. Each is made the first time Leo goes there.

import type { Place, PlaceId } from "../types";
import { dunes, glade } from "./arenas";
import { city } from "./city";
import { bakery } from "./bakery";
import { cafe } from "./cafe";
import { arcade } from "./arcade";
import { desert } from "./desert";
import { forest } from "./forest";
import { home } from "./home";
import { lobby, suite } from "./hotel";
import { school } from "./school";
import { toys } from "./toys";
import { town } from "./town";
import { workshop } from "./workshop";

/** Places not listed here aren't built yet, and nothing may lead to them. */
const MAKE: Partial<Record<PlaceId, () => Place>> = {
  forest,
  home,
  city,
  lobby,
  suite,
  town,
  bakery,
  workshop,
  school,
  cafe,
  arcade,
  desert,
  toys,
  glade,
  dunes,
};

export const placeIds = Object.keys(MAKE) as PlaceId[];

const made = new Map<PlaceId, Place>();

export function getPlace(id: PlaceId): Place {
  const place = made.get(id) ?? MAKE[id]?.();
  if (!place) throw new Error(`No 3D place "${id}"`);
  made.set(id, place);
  return place;
}
