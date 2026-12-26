// Rooms inside buildings: a floor with walls round it and a doorway in the
// middle of the front.

import type { Bilingual } from "../../../text";
import { mapFromText, type Thing } from "../map";
import type { Exit, Person, Place, PlaceId, Spot, Stance, Station } from "../types";

export interface RoomPlan {
  readonly id: PlaceId;
  readonly name: Bilingual;
  /** The floor from above, back wall first, without the walls: "." is floor
   *  and "#" is something in the way. Every room is 12 squares wide, so the
   *  whole of it fits the picture. */
  readonly floor: readonly string[];
  /** Where the doorway leads. */
  readonly out: { readonly to: PlaceId; readonly arrive: Stance };
  readonly exits?: readonly Exit[];
  readonly stations?: readonly Station[];
  readonly people?: readonly Person[];
  readonly ball?: Spot;
}

export const ROOM_WIDTH = 12;
/** The first floor square, inside the walls. */
export const ROOM_LEFT = 1;
export const ROOM_BACK = 1;

/** The middle of the room's doorway. */
export const roomDoor = (rows: number): Spot => ({ x: ROOM_LEFT + ROOM_WIDTH / 2, z: ROOM_BACK + rows + 0.6 });
/** Where Leo stands when he comes in by the doorway. */
export const roomEntrance = (rows: number): Stance => ({ x: ROOM_LEFT + ROOM_WIDTH / 2, z: ROOM_BACK + rows - 0.6, face: Math.PI });

export function room(plan: RoomPlan): Place {
  const { floor, out } = plan;
  const wide = ROOM_WIDTH + 2;
  const wall = "#".repeat(wide);
  // The doorway is two squares wide, and one deep, in the front wall.
  const front = `${"#".repeat(wide / 2 - 1)}..${"#".repeat(wide / 2 - 1)}`;
  const solid: { thing: Thing } = { thing: "solid" };
  const map = mapFromText([wall, ...floor.map((row) => `#${row}#`), front], { "#": solid }, "floor");
  const door = roomDoor(floor.length);
  return {
    id: plan.id,
    name: plan.name,
    map: { ...map, start: roomEntrance(floor.length) },
    camera: { x: door.x, z: ROOM_BACK + floor.length / 2 - 0.3 },
    exits: [{ kind: "door", ...door, ...out }, ...(plan.exits ?? [])],
    stations: plan.stations ?? [],
    people: plan.people ?? [],
    ball: plan.ball,
  };
}
