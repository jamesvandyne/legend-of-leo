// The Village: a calm place with buildings to visit, and no rooms or bosses.
// Its buildings are data, in village.json.

import villageData from "./village.json";

/** What a building is: the Kanji Book Dojo, or one not built yet. */
export type BuildingKind = "dojo" | "comingSoon";

export interface Building {
  id: string;
  kind: BuildingKind;
  /** Where its label sits on the village picture, just below the building,
   *  as percentages of the picture's width and height. */
  spot: { x: number; y: number };
}

/** The village's buildings, in order. */
export const village = villageData.buildings as readonly Building[];

/** Whether a building can be entered: one not built yet can't. */
export function canEnterBuilding(building: Building): boolean {
  return building.kind !== "comingSoon";
}
