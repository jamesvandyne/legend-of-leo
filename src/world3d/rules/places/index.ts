// Every place in the 3D world. Each is made the first time Leo goes there.

import type { Place, PlaceId } from "../types";
import { forest } from "./forest";
import { home } from "./home";
import { town } from "./town";

/** Places not listed here aren't built yet, and nothing may lead to them. */
const MAKE: Partial<Record<PlaceId, () => Place>> = {
  forest,
  home,
  town,
};

export const placeIds = Object.keys(MAKE) as PlaceId[];

const made = new Map<PlaceId, Place>();

export function getPlace(id: PlaceId): Place {
  const place = made.get(id) ?? MAKE[id]?.();
  if (!place) throw new Error(`No 3D place "${id}"`);
  made.set(id, place);
  return place;
}
