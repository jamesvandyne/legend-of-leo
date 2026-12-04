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
  boss: {
    id: string;
    /** False while a region's boss fight is not built yet. */
    ready: boolean;
    /** Subjects of the boss's question waves, in turn: a new wave starts
     *  whenever the board runs out of correct answers. */
    waves: Subject[];
  };
}

export const forest = forestData as Region;

/** Every region in the world. Room and boss ids are unique across all of them. */
export const regions: readonly Region[] = [forest];

export type RoomStatus = "cleared" | "open" | "locked";
export type BossStatus = "locked" | "comingSoon" | "open" | "cleared";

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
  if (cleared.includes(region.boss.id)) return "cleared";
  if (!region.rooms.every((r) => cleared.includes(r.id))) return "locked";
  return region.boss.ready ? "open" : "comingSoon";
}

/** Whether a room (or the boss) on the map can be played: it must be open or cleared. */
export function canEnter(region: Region, cleared: readonly string[], id: string): boolean {
  if (id === region.boss.id) {
    const boss = bossStatus(region, cleared);
    return boss === "open" || boss === "cleared";
  }
  const i = region.rooms.findIndex((r) => r.id === id);
  return i >= 0 && roomStatuses(region, cleared)[i] !== "locked";
}

/** What clearing a room opened on the map: the next room, the boss, or a
 *  boss that is not built yet. `cleared` already includes the new room. */
export type MapNews = "newRoomOpen" | "bossWaiting" | "bossComingSoon";

export function mapNews(region: Region, cleared: readonly string[]): MapNews {
  const boss = bossStatus(region, cleared);
  if (boss === "open") return "bossWaiting";
  return boss === "comingSoon" ? "bossComingSoon" : "newRoomOpen";
}

/** The subject of a boss wave, counting from 0. */
export function bossWave(region: Region, wave: number): Subject {
  const { waves } = region.boss;
  return waves[wave % waves.length];
}

export function findRoom(region: Region, id: string): MapRoom | undefined {
  return region.rooms.find((r) => r.id === id);
}
