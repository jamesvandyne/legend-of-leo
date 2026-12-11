// The world map: regions of rooms that open one after another, ending in a
// boss. Regions are data: each JSON file in regions/ is picked up
// automatically, and its place goes in overworld.json.

import {
  burningTwist,
  deepWaterTwist,
  defaultConfig,
  scatter,
  scatterIce,
  startSquares,
  type GameConfig,
  type TwistRules,
} from "../game";
import type { Rng } from "../rng";
import overworldData from "./overworld.json";
import type { RoomRecord } from "./progress";

export type Subject = "kanji" | "math";

export interface MapRoom {
  id: string;
  subject: Subject;
}

/** A region's own rule for its rooms and boss. */
export type Twist = "burning" | "deepWater" | "ice";

export interface Region {
  id: string;
  /** Applies to this region's rooms and boss, never to free play. */
  twist?: Twist;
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

/** Every region in the world, one per file in regions/. Room and boss ids
 *  are unique across all of them. */
export const regions: readonly Region[] = Object.values(
  import.meta.glob<Region>("./regions/*.json", { eager: true, import: "default" }),
);

/** The region with this id. `usedBy` names what asked, for the error. */
function regionNamed(id: string | undefined, usedBy = "the world"): Region {
  const region = regions.find((r) => r.id === id);
  if (!region) throw new Error(`No region "${id}" for ${usedBy}`);
  return region;
}

export const forest = regionNamed("forest");
export const volcano = regionNamed("volcano");
export const sea = regionNamed("sea");
export const ice = regionNamed("ice");

/** The Ink King's phases, in order: each has a region's twist (the forest
 *  has none) and tints him in its colour. The hits are shared out evenly,
 *  2 each. */
export const finalPhases: readonly Region[] = [forest, volcano, sea, ice];

/** Sword hits in each of the Ink King's phases. */
const hitsPerPhase = () => finalBoss.hp / finalPhases.length;

/** The phase of the Ink King's fight with this many hits left: hits 1–2
 *  are the first, 3–4 the second, and so on. */
export function finalPhase(hpLeft: number): Region {
  const i = Math.floor((finalBoss.hp - hpLeft) / hitsPerPhase());
  return finalPhases[Math.max(0, Math.min(i, finalPhases.length - 1))];
}

/** The hits the Ink King has left at the start of a phase: a run continued
 *  from it counts the earlier phases' hits as done. */
export function phaseStartHp(phase: Region): number {
  const i = finalPhases.indexOf(phase);
  if (i < 0) throw new Error(`"${phase.id}" is not a phase of the Ink King's fight`);
  return finalBoss.hp - i * hitsPerPhase();
}

/** The hits the Ink King has left when each phase is finished, in phase
 *  order: 6, 4, 2 and 0. Each lights a pane of the fight's lantern. */
export function phaseEnds(): number[] {
  return finalPhases.map((phase) => phaseStartHp(phase) - hitsPerPhase());
}

/** The fight's lantern with this many hits left: a pane for each phase, in
 *  order, lit once that phase is finished. */
export function fightLantern(hpLeft: number): { phase: Region; lit: boolean }[] {
  const ends = phaseEnds();
  return finalPhases.map((phase, i) => ({ phase, lit: hpLeft <= ends[i] }));
}

/** The rules of a phase's twist, placed for a fight that has gone on:
 *  never under Leo or the monster, and ice leaves every square reachable
 *  from where Leo stands. */
export function phaseTwist(
  phase: Region,
  state: { config: GameConfig; player: number; monster: number },
  rng: Rng,
): TwistRules {
  return twistRules(phase.twist, state.config, rng, [state.player, state.monster], state.player);
}

/** The Ink King, the final area's boss. He is fought on his own, with no
 *  rooms before him, and always takes 8 sword hits. He is not a region, so
 *  beating him adds no heart container and no lantern piece. */
export const finalBoss: { readonly id: string; readonly hp: number; readonly waves: readonly Subject[] } = {
  id: "final-boss",
  hp: 8,
  waves: ["kanji", "math"],
};

/** A place on the overworld picture: a region to play, a region not built
 *  yet, the final area, or the village. A region's place may open only once the region it
 *  `opensAfter` has its boss beaten. */
export type Place =
  | { id: string; kind: "region"; region: Region; opensAfter?: Region }
  | { id: string; kind: "comingSoon" }
  | { id: string; kind: "final" }
  | { id: string; kind: "village" };

export type PlaceStatus = "open" | "cleared" | "comingSoon" | "locked";

/** The overworld's places, in order. A region's place names it by id in overworld.json. */
export const overworld: readonly Place[] = overworldData.places.map((p): Place => {
  if (p.kind === "comingSoon" || p.kind === "final" || p.kind === "village") return { id: p.id, kind: p.kind };
  const place: Place = { id: p.id, kind: "region", region: regionNamed(p.region, `place "${p.id}"`) };
  if ("opensAfter" in p) place.opensAfter = regionNamed(p.opensAfter, `place "${p.id}"`);
  return place;
});

/** A region's place is locked until the region it `opensAfter` has its boss
 *  beaten, and cleared once its own boss is beaten. The final area opens once
 *  every region's boss is beaten, and is cleared once the Ink King is. The
 *  village is always open: it has nothing to clear. */
export function placeStatus(place: Place, cleared: readonly string[]): PlaceStatus {
  switch (place.kind) {
    case "final":
      if (cleared.includes(finalBoss.id)) return "cleared";
      return regions.every((r) => cleared.includes(r.boss.id)) ? "open" : "locked";
    case "comingSoon":
      return "comingSoon";
    case "village":
      return "open";
    case "region":
      if (cleared.includes(place.region.boss.id)) return "cleared";
      return place.opensAfter && !cleared.includes(place.opensAfter.boss.id) ? "locked" : "open";
  }
}

/** A place's stars, out of 3 for each room and boss: a region's, or the Ink
 *  King's in the final area. Other places have none. */
export function placeStars(
  place: Place,
  records: Readonly<Record<string, RoomRecord>>,
): { earned: number; total: number } | null {
  if (place.kind === "region") return regionStars(place.region, records);
  if (place.kind === "final") return { earned: records[finalBoss.id]?.stars ?? 0, total: 3 };
  return null;
}

/** Whether a place can be entered: it must be open or cleared. */
export function canEnterPlace(place: Place, cleared: readonly string[]): boolean {
  const status = placeStatus(place, cleared);
  return status === "open" || status === "cleared";
}

/** The places that going from `before` to `after` opened. */
export function placesOpened(
  places: readonly Place[],
  before: readonly string[],
  after: readonly string[],
): Place[] {
  return places.filter((p) => !canEnterPlace(p, before) && canEnterPlace(p, after));
}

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

/** A region's stars: those earned in its rooms and boss, out of 3 each. */
export function regionStars(
  region: Region,
  records: Readonly<Record<string, RoomRecord>>,
): { earned: number; total: number } {
  const ids = [...region.rooms.map((r) => r.id), region.boss.id];
  return { earned: ids.reduce((sum, id) => sum + (records[id]?.stars ?? 0), 0), total: ids.length * 3 };
}

/** What clearing a room opened on the map: the next room, the boss, or a
 *  boss that is not built yet. When the boss was beaten before the region
 *  gained rooms, clearing the last of them opens nothing: every room is
 *  cleared. `cleared` already includes the new room. */
export type MapNews = "newRoomOpen" | "bossWaiting" | "bossComingSoon" | "allRoomsCleared";

export function mapNews(region: Region, cleared: readonly string[]): MapNews {
  const boss = bossStatus(region, cleared);
  if (boss === "open") return "bossWaiting";
  if (boss === "comingSoon") return "bossComingSoon";
  return boss === "cleared" && region.rooms.every((r) => cleared.includes(r.id)) ? "allRoomsCleared" : "newRoomOpen";
}

/** A room's config with its region's twist, if any. Free play has no region.
 *  Deep water and ice go on random squares, never where Leo or the monster
 *  starts, and ice never cuts a square off. */
export function withTwist(config: GameConfig, region: Region | null, rng: Rng): GameConfig {
  const { player, monster } = startSquares(config.board);
  return { ...config, ...twistRules(region?.twist, config, rng, [player, monster], player) };
}

/** The rules for a twist (none with undefined) in a room with this config.
 *  Deep water and ice go on random squares, never one in `avoid`, and ice
 *  leaves every square reachable from `from`, where Leo stands. */
export function twistRules(
  twist: Twist | undefined,
  config: GameConfig,
  rng: Rng,
  avoid: readonly number[],
  from: number,
): TwistRules {
  const { board, twistSquares } = config;
  return {
    burn: twist === "burning" ? burningTwist : null,
    water:
      twist === "deepWater"
        ? { cells: scatter(rng, board, twistSquares.deepWater, avoid), wadeMs: deepWaterTwist.wadeMs }
        : null,
    ice: twist === "ice" ? scatterIce(rng, board, twistSquares.ice, avoid, from) : null,
  };
}

/** The subject of a boss wave, counting from 0: a region's boss or the Ink King. */
export function bossWave(boss: { readonly waves: readonly Subject[] }, wave: number): Subject {
  const { waves } = boss;
  return waves[wave % waves.length];
}

export function findRoom(region: Region, id: string): MapRoom | undefined {
  return region.rooms.find((r) => r.id === id);
}

/** Hearts can grow up to this many, one heart container per beaten boss. */
const MAX_HEARTS = 7;

/** Hearts at the start of every room, free play included: the usual hearts
 *  plus one for each beaten boss, up to 7. Worked out from the cleared list,
 *  so replaying a boss adds nothing and older saves need no change. */
export function heartsFor(regions: readonly Region[], cleared: readonly string[]): number {
  const beaten = regions.filter((r) => cleared.includes(r.boss.id)).length;
  return Math.min(MAX_HEARTS, defaultConfig.hearts + beaten);
}

/** Sword hits the first boss takes. Each boss beaten adds one more for the
 *  bosses still to come. */
const FIRST_BOSS_HP = 4;

/** Sword hits a region's boss takes: 4, plus one for every other boss
 *  already beaten, so later bosses are harder whatever order they are
 *  played in (4, 5, 6, 7). Worked out from the cleared list, like hearts. */
export function bossHpFor(regions: readonly Region[], cleared: readonly string[], region: Region): number {
  const others = regions.filter((r) => r.id !== region.id && cleared.includes(r.boss.id)).length;
  return FIRST_BOSS_HP + others;
}

/** The new number of hearts if going from `before` to `after` added one, or null. */
export function heartGained(
  regions: readonly Region[],
  before: readonly string[],
  after: readonly string[],
): number | null {
  const hearts = heartsFor(regions, after);
  return hearts > heartsFor(regions, before) ? hearts : null;
}

/** The places that each hold a lantern piece: every boss place on the
 *  overworld, which is every place but the final area and the village. */
function piecePlaces(places: readonly Place[]): Place[] {
  return places.filter((p) => p.kind !== "final" && p.kind !== "village");
}

/** Which lantern pieces are collected, one per boss place in overworld order.
 *  A piece is collected once that place's boss is beaten, so older saves
 *  need no change. */
export function lanternPieces(places: readonly Place[], cleared: readonly string[]): boolean[] {
  return piecePlaces(places).map((p) => placeStatus(p, cleared) === "cleared");
}

export interface LanternCount {
  found: number;
  total: number;
}

export function lanternCount(places: readonly Place[], cleared: readonly string[]): LanternCount {
  const pieces = lanternPieces(places, cleared);
  return { found: pieces.filter(Boolean).length, total: pieces.length };
}

/** The new count if going from `before` to `after` found a piece, or null. */
export function pieceGained(
  places: readonly Place[],
  before: readonly string[],
  after: readonly string[],
): LanternCount | null {
  const now = lanternCount(places, after);
  return now.found > lanternCount(places, before).found ? now : null;
}

/** The places whose lantern piece is found, in overworld order. */
export function foundPieces(places: readonly Place[], cleared: readonly string[]): Place[] {
  return piecePlaces(places).filter((p) => placeStatus(p, cleared) === "cleared");
}
