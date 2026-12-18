// The Village: a calm place with buildings to visit, and no rooms or bosses.
// Its buildings are data, in village.json.

import villageData from "./village.json";

/** What a building is: the Kanji School, the gear shop, the Number Mill, the Word Bakery, the Kanji Workshop, or one not built yet. The school and
 *  its practice are called the dojo in code and saves, after their first look. */
export type BuildingKind = "dojo" | "shop" | "mill" | "bakery" | "workshop" | "comingSoon";

export interface Building {
  id: string;
  kind: BuildingKind;
  /** Where its label sits on the village picture, just below the building,
   *  as percentages of the picture's width and height. */
  spot: { x: number; y: number };
  /** How big it is drawn, if not full size: the back row is further away. */
  scale?: number;
}

/** The village's buildings, in order. */
export const village = villageData.buildings as readonly Building[];

/** Whether a building can be entered: one not built yet can't. */
export function canEnterBuilding(building: Building): boolean {
  return building.kind !== "comingSoon";
}
