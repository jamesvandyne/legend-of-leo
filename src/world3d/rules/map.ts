// The maps of the 3D world: a grid of squares, each with its ground and
// maybe something standing on it. x runs east and z runs south, one unit to
// a square, and square (3, 5) covers 3 ≤ x < 4 and 5 ≤ z < 6.

import { hash, seededRng } from "./noise";

export type Ground = "grass" | "path" | "water";
export type Thing = "tree" | "bush" | "rock" | "flowers";

export interface Spot {
  readonly x: number;
  readonly z: number;
}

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

/** Whether someone `radius` wide fits at a spot. */
export function fits(map: WorldMap, x: number, z: number, radius: number): boolean {
  return (
    isOpen(map, squareAt(map, x - radius, z - radius)) &&
    isOpen(map, squareAt(map, x + radius, z - radius)) &&
    isOpen(map, squareAt(map, x - radius, z + radius)) &&
    isOpen(map, squareAt(map, x + radius, z + radius))
  );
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

const WIDTH = 64;
const DEPTH = 48;
const START = { x: 12.5, z: 24.5 };
/** Squares at the edge that are always trees. */
const BORDER = 2;
const PONDS = [
  { x: 48, z: 12, rx: 6.5, rz: 4.2 },
  { x: 18, z: 38, rx: 4, rz: 2.6 },
];

/** The forest: a winding path from west to east with a branch to the north,
 *  a lake, a pond, and trees that thin out near the paths. */
export function forestMap(): WorldMap {
  const rng = seededRng(7);
  const ground = new Array<Ground>(WIDTH * DEPTH).fill("grass");
  const things = new Array<Thing | null>(WIDTH * DEPTH).fill(null);
  const at = (x: number, z: number) => z * WIDTH + x;
  const turn = () => (rng() < 0.5 ? -1 : 1);

  let z = Math.floor(START.z);
  let branchFrom = z;
  let branchX = 34;
  for (let x = 0; x < WIDTH; x++) {
    if (x > START.x + 3 && rng() < 0.3) z = Math.max(6, Math.min(DEPTH - 8, z + turn()));
    if (x === branchX) branchFrom = z;
    ground[at(x, z)] = ground[at(x, z + 1)] = "path";
  }
  for (let bz = branchFrom; bz >= 0; bz--) {
    if (rng() < 0.3) branchX += turn();
    ground[at(branchX, bz)] = ground[at(branchX + 1, bz)] = "path";
  }
  for (let sz = 0; sz < DEPTH; sz++)
    for (let sx = 0; sx < WIDTH; sx++)
      if (PONDS.some((p) => ((sx - p.x) / p.rx) ** 2 + ((sz - p.z) / p.rz) ** 2 < 1)) ground[at(sx, sz)] = "water";

  const nearPath = (x: number, cz: number) => {
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const nz = cz + dz;
        if (nx >= 0 && nz >= 0 && nx < WIDTH && nz < DEPTH && ground[at(nx, nz)] === "path") return true;
      }
    return false;
  };
  for (let sz = 0; sz < DEPTH; sz++)
    for (let sx = 0; sx < WIDTH; sx++) {
      const i = at(sx, sz);
      if (ground[i] === "water") continue;
      if (sx < BORDER || sz < BORDER || sx >= WIDTH - BORDER || sz >= DEPTH - BORDER) {
        things[i] = "tree";
        continue;
      }
      if (ground[i] === "path") continue;
      const fromStart = Math.hypot(sx - Math.floor(START.x), sz - Math.floor(START.z));
      // Trees come in clumps a few squares wide.
      const clump = (hash(sx >> 2, sz >> 2) + hash((sx + 2) >> 2, (sz + 1) >> 2)) / 2;
      const r = rng();
      if (fromStart > 5 && r < clump * 0.62 && !nearPath(sx, sz)) things[i] = "tree";
      else if (fromStart > 3 && r > 0.95) things[i] = "bush";
      else if (fromStart > 3 && r > 0.93) things[i] = "rock";
      else if (r > 0.85) things[i] = "flowers";
    }

  // A clearing with no way in becomes trees.
  const map: WorldMap = { width: WIDTH, depth: DEPTH, ground, things, start: START };
  const reachable = reachableFrom(map, START);
  for (let i = 0; i < things.length; i++) if (isOpen(map, i) && !reachable.has(i)) things[i] = "tree";
  return map;
}
