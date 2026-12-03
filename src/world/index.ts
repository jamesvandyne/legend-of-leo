// The world map: regions of rooms that open one after another, ending in a
// boss. Regions are data (forest.json); adding one needs no code.

import forestData from "./forest.json";

export type Subject = "kanji" | "math";

export interface MapRoom {
  id: string;
  subject: Subject;
}

export interface Region {
  id: string;
  rooms: MapRoom[];
  /** `ready` is false while the boss fight is not built yet. */
  boss: { id: string; ready: boolean };
}

export const forest = forestData as Region;

export type RoomStatus = "cleared" | "open" | "locked";
export type BossStatus = "locked" | "comingSoon" | "open";

/** Each room's status: the first room is open, and clearing a room opens the next.
 *  Cleared rooms stay playable. */
export function roomStatuses(region: Region, cleared: readonly string[]): RoomStatus[] {
  return region.rooms.map((room, i) => {
    if (cleared.includes(room.id)) return "cleared";
    return i === 0 || cleared.includes(region.rooms[i - 1].id) ? "open" : "locked";
  });
}

/** The boss opens once every room is cleared. */
export function bossStatus(region: Region, cleared: readonly string[]): BossStatus {
  if (!region.rooms.every((r) => cleared.includes(r.id))) return "locked";
  return region.boss.ready ? "open" : "comingSoon";
}

export function findRoom(region: Region, id: string): MapRoom | undefined {
  return region.rooms.find((r) => r.id === id);
}
