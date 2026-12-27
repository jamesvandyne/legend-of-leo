// Sunny Dunes, the desert. Its map is worked out the same way every time.

import { pick } from "../../../rng";
import { strings3d } from "../../../text/world3d";
import type { Ground, Thing, WorldMap } from "../map";
import { hash, seededRng } from "../noise";
import type { Place, Spot } from "../types";

const WIDTH = 64;
const DEPTH = 48;
/** Squares at the edge nobody can go onto. */
const BORDER = 2;
const START = { x: 8.5, z: 24.5 };
export const OASIS = { x: 31, z: 12, rx: 6.2, rz: 3.6 };
/** The Camel Park's fence, by its first and last squares. */
export const PARK = { left: 20, right: 35, top: 32, bottom: 41 };
/** The squares left open in the north side of the fence. */
export const GATE = [27, 28] as const;
/** The middle of the hut the Number Mill is in, and of the round tent. */
export const MILL: Spot = { x: 37.5, z: 15.5 };
export const TENT: Spot = { x: 44.9, z: 16.6 };
/** In the park. */
export const TROUGH: Spot = { x: 32.5, z: 39.8 };
export const HAY: Spot = { x: 23.2, z: 39.6 };

/** First and last squares across, then down. */
type Box = readonly [left: number, right: number, top: number, bottom: number];
const PATHS: readonly Box[] = [
  [3, 58, 24, 25],
  [36, 37, 17, 23],
  [44, 45, 20, 23],
  [27, 28, 26, 31],
];
const BUILDINGS: readonly Box[] = [
  [36, 38, 14, 16],
  [43, 46, 15, 18],
];
/** Left clear of cacti and stones, round the mill and the tent. */
const CLEARINGS: readonly Box[] = [
  [34, 40, 12, 19],
  [41, 48, 13, 21],
];
const PALMS = [
  [24, 9],
  [25, 15],
  [37, 9],
  [33, 7],
  [27, 7],
  [22, 13],
  [36, 11],
  [21, 35],
  [34, 39],
] as const;

export interface Cactus extends Spot {
  /** Tall with arms, round, or flat pads. */
  readonly kind: "saguaro" | "barrel" | "pear";
  readonly size: number;
  readonly turn: number;
}

/** The desert's map, with what stands on it. */
export interface Desert {
  readonly map: WorldMap;
  readonly cacti: readonly Cactus[];
  readonly palms: readonly Spot[];
}

function build(): Desert {
  const rng = seededRng(31);
  const ground = Array.from({ length: WIDTH * DEPTH }, (): Ground => "sand");
  const things = new Array<Thing | null>(WIDTH * DEPTH).fill(null);
  const at = (x: number, z: number) => z * WIDTH + x;
  const each = ([left, right, top, bottom]: Box, visit: (x: number, z: number) => void) => {
    for (let z = top; z <= bottom; z++) for (let x = left; x <= right; x++) visit(x, z);
  };
  const within = ([left, right, top, bottom]: Box, x: number, z: number) => x >= left && x <= right && z >= top && z <= bottom;
  const all: Box = [0, WIDTH - 1, 0, DEPTH - 1];

  for (const path of PATHS) each(path, (x, z) => (ground[at(x, z)] = "path"));
  each(all, (x, z) => {
    if (((x + 0.5 - OASIS.x) / OASIS.rx) ** 2 + ((z + 0.5 - OASIS.z) / OASIS.rz) ** 2 < 1) ground[at(x, z)] = "water";
  });
  const { left, right, top, bottom } = PARK;
  each([left, right, top, bottom], (x, z) => {
    ground[at(x, z)] = "grass";
    if (x === left || x === right || z === top || z === bottom) things[at(x, z)] = "solid";
  });
  for (const x of GATE) things[at(x, top)] = null;
  for (const { x, z } of [TROUGH, HAY]) things[at(Math.floor(x), Math.floor(z))] = "solid";
  for (const box of BUILDINGS) each(box, (x, z) => (things[at(x, z)] = "building"));

  const cacti: Cactus[] = [];
  each(all, (x, z) => {
    if (x < BORDER || z < BORDER || x >= WIDTH - BORDER || z >= DEPTH - BORDER) {
      things[at(x, z)] = "solid";
      return;
    }
    if (ground[at(x, z)] !== "sand" || things[at(x, z)]) return;
    let nearOther = false;
    each([x - 1, x + 1, z - 1, z + 1], (nx, nz) => (nearOther = nearOther || ground[at(nx, nz)] !== "sand"));
    if (nearOther || Math.hypot(x - 8, z - START.z) < 4 || CLEARINGS.some((c) => within(c, x, z))) return;
    const r = rng();
    // Cacti are closer together in some parts than in others.
    const cactus = 0.045 + (hash(x >> 2, z >> 2) + hash((x + 2) >> 2, (z + 1) >> 2)) * 0.035;
    if (r < cactus) {
      things[at(x, z)] = "cactus";
      const kind = rng() < 0.55 ? "saguaro" : pick(rng, ["barrel", "pear"] as const);
      cacti.push({ x: x + 0.5, z: z + 0.5, kind, size: 0.8 + rng() * 0.45, turn: rng() * 6.28 });
    } else if (r < cactus + 0.014) things[at(x, z)] = "rock";
    else if (r < cactus + 0.024) things[at(x, z)] = "flowers";
  });
  for (const [x, z] of PALMS) things[at(x, z)] = "tree";
  const palms = PALMS.map(([x, z]) => ({ x: x + 0.5, z: z + 0.5 }));
  // A palm takes the place of a cactus.
  const standing = cacti.filter((c) => things[at(Math.floor(c.x), Math.floor(c.z))] === "cactus");
  return { map: { width: WIDTH, depth: DEPTH, ground, things, start: START }, cacti: standing, palms };
}

let made: Desert | undefined;
export const desertPlan = (): Desert => (made = made ?? build());

export const desert = (): Place => ({
  id: "desert",
  name: strings3d.desert.name,
  map: desertPlan().map,
  exits: [{ kind: "stone", x: 5.5, z: 24.5, to: "town", arrive: { x: 28.5, z: 24.7, face: 0 } }],
  stations: [
    { x: 37.5, z: 17.6, reach: 1.1, hint: strings3d.desert.turnMill, use: { type: "open", screen: "mill" } },
    { x: 44.9, z: 19.5, reach: 1.1, hint: strings3d.desert.playMunch, use: { type: "open", screen: "munch" } },
  ],
  people: [],
  rocks: 45,
  wild: { kinds: ["scorpion", "cactling", "sandSlime"], arena: "dunes", notOn: "grass" },
  foes: {
    groups: [
      { kind: "scorpion", count: 4, away: 9 },
      { kind: "cactling", count: 3, away: 9 },
      { kind: "sandSlime", count: 3, away: 9 },
    ],
    // The Camel Park is a quiet place to arrive in.
    notOn: "grass",
    boss: "cobra",
  },
  weeds: 7,
  camels: {
    camels: [
      { x: 25, z: 36, fur: "#c9a06a" },
      { x: 31, z: 37, fur: "#b58a55" },
    ],
    from: { x: PARK.left + 2, z: PARK.top + 2 },
    to: { x: PARK.right - 1, z: PARK.bottom - 1 },
  },
});
