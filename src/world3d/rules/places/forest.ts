// The forest, where the 3D world starts.

import { strings3d } from "../../../text/world3d";
import { isOpen, reachableFrom, type Ground, type Thing, type WorldMap } from "../map";
import { hash, seededRng } from "../noise";
import type { Place } from "../types";
import { roomEntrance } from "./room";

const WIDTH = 64;
const DEPTH = 48;
const START = { x: 12.5, z: 24.5 };
/** Squares at the edge that are always trees. */
const BORDER = 2;
const PONDS = [
  { x: 48, z: 12, rx: 6.5, rz: 4.2 },
  { x: 18, z: 38, rx: 4, rz: 2.6 },
];

/** A winding path from west to east with a branch to the north,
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

export function forest(): Place {
  return {
    id: "forest",
    name: strings3d.forest,
    map: forestMap(),
    exits: [
      { kind: "stone", x: 9.5, z: 22.5, to: "home", arrive: roomEntrance(9) },
      // TEMPORARY: moves to Maple Town once that is built.
      { kind: "stone", x: 5.5, z: 22.5, to: "city", arrive: { x: 14.5, z: 23.8, face: 0 } },
    ],
    stations: [],
    people: [],
    rocks: 45,
    foes: {
      groups: [
        { kind: "slime", count: 5, away: 9 },
        { kind: "thornling", count: 3, away: 12 },
        { kind: "dokka", count: 2, away: 14 },
      ],
      boss: "slimeKing",
    },
  };
}
