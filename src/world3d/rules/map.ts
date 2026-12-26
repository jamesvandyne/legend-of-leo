// The maps of the 3D world: a grid of squares, each with its ground and
// maybe something standing on it. x runs east and z runs south, one unit to
// a square, and square (3, 5) covers 3 ≤ x < 4 and 5 ≤ z < 6.

import type { Spot } from "./types";

export type Ground = "grass" | "path" | "water" | "road" | "pavement" | "plaza" | "sand" | "floor";
/** "solid" is anything drawn by the place itself: furniture, a fence, a wall. */
export type Thing = "tree" | "bush" | "rock" | "flowers" | "building" | "cactus" | "solid";

export interface WorldMap {
  readonly width: number;
  readonly depth: number;
  /** One entry per square, row by row. See `squareAt`. */
  readonly ground: readonly Ground[];
  readonly things: readonly (Thing | null)[];
  /** Where Leo starts. */
  readonly start: Spot;
}

/** Which entry a spot's square is, or -1 off the map. */
export function squareAt(map: WorldMap, x: number, z: number): number {
  const cx = Math.floor(x);
  const cz = Math.floor(z);
  return cx < 0 || cz < 0 || cx >= map.width || cz >= map.depth ? -1 : cz * map.width + cx;
}

/** Whether Leo can stand on a square. Flowers don't stop him. */
export function isOpen(map: WorldMap, square: number): boolean {
  if (square < 0 || map.ground[square] === "water") return false;
  const thing = map.things[square];
  return thing === null || thing === "flowers";
}

/** Whether something is true of every square under someone `radius` wide. */
export function everySquare(
  map: WorldMap,
  x: number,
  z: number,
  radius: number,
  is: (map: WorldMap, square: number) => boolean,
): boolean {
  for (let cz = Math.floor(z - radius); cz <= Math.floor(z + radius); cz++)
    for (let cx = Math.floor(x - radius); cx <= Math.floor(x + radius); cx++) if (!is(map, squareAt(map, cx, cz))) return false;
  return true;
}

/** Whether someone `radius` wide fits at a spot. */
export function fits(map: WorldMap, x: number, z: number, radius: number): boolean {
  return everySquare(map, x, z, radius, isOpen);
}

/** The four spots close around one. */
export const AROUND = [
  [-0.3, -0.3],
  [0.3, -0.3],
  [-0.3, 0.3],
  [0.3, 0.3],
] as const;

/** The share of a kind of ground around a spot, from 0 to 1, so the edges
 *  between kinds are soft. */
export function groundShare(map: WorldMap, x: number, z: number, kind: Ground): number {
  return AROUND.filter(([dx, dz]) => map.ground[squareAt(map, x + dx, z + dz)] === kind).length / AROUND.length;
}

/** Every square that can be walked to from a spot. */
export function reachableFrom(map: WorldMap, from: Spot): Set<number> {
  const first = squareAt(map, from.x, from.z);
  const seen = new Set<number>([first]);
  const queue = [first];
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    const x = at % map.width;
    const z = Math.floor(at / map.width);
    for (const next of [
      squareAt(map, x + 1, z),
      squareAt(map, x - 1, z),
      squareAt(map, x, z + 1),
      squareAt(map, x, z - 1),
    ]) {
      if (seen.has(next) || !isOpen(map, next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen;
}

/** A map drawn in text, one letter a square, for small places and tests.
 *  `key` says what each letter is; "L" is where Leo starts. */
export function mapFromText(
  rows: readonly string[],
  key: Readonly<Record<string, { ground?: Ground; thing?: Thing }>>,
  ground: Ground,
): WorldMap {
  const cells = rows.join("").split("");
  const width = rows[0].length;
  const leo = cells.indexOf("L");
  return {
    width,
    depth: rows.length,
    ground: cells.map((c) => key[c]?.ground ?? ground),
    things: cells.map((c) => key[c]?.thing ?? null),
    start: { x: (leo % width) + 0.5, z: Math.floor(leo / width) + 0.5 },
  };
}
