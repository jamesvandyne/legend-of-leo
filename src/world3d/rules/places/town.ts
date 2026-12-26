// Maple Town: streets with houses along them, shops, and a park. Its map is
// worked out the same way every time.

import { strings3d } from "../../../text/world3d";
import { doorOf, outsideOf, wayInto, type House } from "../buildings";
import type { Ground, Thing, WorldMap } from "../map";
import { seededRng } from "../noise";
import type { Person, Place, PlaceId, Spot, Stance } from "../types";
import { PARK_BALL, RIDE_SQUARES, rideStations } from "./playground";
import { roomEntrance } from "./room";

const WIDTH = 64;
const DEPTH = 48;
/** Squares at the edge that are always trees. */
const BORDER = 2;
const START = { x: 20.5, z: 23.5 };
/** The stones are in a row along the main street. */
const TO_FOREST = { x: 17.5, z: 23.5 };
const TO_DESERT = { x: 28.5, z: 23.5 };

/** The first and last square across each street. */
const STREETS_DOWN = [
  [12, 13],
  [30, 32],
  [50, 51],
] as const;
const STREETS_ACROSS = [
  [8, 9],
  [22, 24],
  [36, 37],
] as const;

/** The land between the streets. */
const BLOCKS_ACROSS = [
  [2, 11],
  [14, 29],
  [33, 49],
  [52, 61],
] as const;
const BLOCKS_DOWN = [
  [2, 7],
  [10, 21],
  [25, 35],
  [38, 45],
] as const;

/** The park, with the playground in it (playground.ts). */
const PARK = { left: 34, right: 48, top: 11, bottom: 20 };
const PARK_TREES = [
  [34, 11],
  [48, 11],
  [48, 20],
  [41, 12],
  [41, 20],
] as const;
/** The middle of the fountain, which is three squares across. */
export const FOUNTAIN: Spot = { x: 41.5, z: 16.5 };
const BENCHES = [
  [38, 20],
  [44, 20],
] as const;

/** The buildings with a sign, by the corner of the house each one is in. */
export const SHOPS = {
  home: { x: 19, z: 17 },
  workshop: { x: 6, z: 17 },
  cafe: { x: 7, z: 32 },
  bakery: { x: 19, z: 32 },
  toys: { x: 24, z: 32 },
  school: { x: 38, z: 32 },
} as const;
export type Shop = keyof typeof SHOPS;

/** The town's map, with what stands on its solid squares. */
export interface Town {
  readonly map: WorldMap;
  readonly houses: readonly (House & { readonly shop: Shop | null })[];
  /** The middle of the square each one is on. */
  readonly lamps: readonly Spot[];
  readonly benches: readonly Spot[];
  /** The coffee shop's tables outside. Mum and Dad are at the first. */
  readonly tables: readonly Spot[];
}

function build(): Town {
  const rng = seededRng(11);
  const ground = Array.from({ length: WIDTH * DEPTH }, (): Ground => "grass");
  const things = new Array<Thing | null>(WIDTH * DEPTH).fill(null);
  const at = (x: number, z: number) => z * WIDTH + x;
  const middle = ([x, z]: readonly [number, number]): Spot => ({ x: x + 0.5, z: z + 0.5 });
  /** Every square of a box, edges included. */
  const each = (left: number, right: number, top: number, bottom: number, visit: (x: number, z: number) => void) => {
    for (let z = top; z <= bottom; z++) for (let x = left; x <= right; x++) visit(x, z);
  };
  const inside = [BORDER, WIDTH - BORDER - 1, BORDER, DEPTH - BORDER - 1] as const;

  for (const [a, b] of STREETS_DOWN) each(a, b, inside[2], inside[3], (x, z) => (ground[at(x, z)] = "road"));
  for (const [a, b] of STREETS_ACROSS) each(inside[0], inside[1], a, b, (x, z) => (ground[at(x, z)] = "road"));
  each(...inside, (x, z) => {
    if (ground[at(x, z)] === "road") return;
    each(x - 1, x + 1, z - 1, z + 1, (nx, nz) => {
      if (ground[at(nx, nz)] === "road") ground[at(x, z)] = "pavement";
    });
  });
  each(0, WIDTH - 1, 0, DEPTH - 1, (x, z) => {
    if (x < BORDER || z < BORDER || x >= WIDTH - BORDER || z >= DEPTH - BORDER) things[at(x, z)] = "tree";
  });

  each(PARK.left, PARK.right, PARK.top, PARK.bottom, (x, z) => (ground[at(x, z)] = "plaza"));
  each(39, 43, 14, 18, (x, z) => (things[at(x, z)] = "flowers"));
  each(40, 42, 15, 17, (x, z) => (things[at(x, z)] = "solid"));
  for (const [x, z] of [...BENCHES, ...RIDE_SQUARES]) things[at(x, z)] = "solid";
  for (const [x, z] of PARK_TREES) things[at(x, z)] = "tree";

  const houses: Town["houses"][number][] = [];
  for (const [left, right] of BLOCKS_ACROSS)
    for (const [top, bottom] of BLOCKS_DOWN) {
      if (left === 33 && top === 10) continue; // the park
      // Inside the pavement, which the edge of the town doesn't have.
      const x0 = left > BORDER ? left + 1 : left;
      const x1 = right < WIDTH - BORDER - 1 ? right - 1 : right;
      const z0 = top > BORDER ? top + 1 : top;
      const z1 = bottom < DEPTH - BORDER - 1 ? bottom - 1 : bottom;
      const twoRows = top > BORDER && bottom < DEPTH - BORDER - 1;
      const space = z1 - z0 + 1;
      const depth = Math.min(4, twoRows ? Math.floor((space - 2) / 2) : space - 1);
      const rows: { z: number; front: House["front"] }[] = [];
      if (bottom < DEPTH - BORDER - 1) rows.push({ z: z1 - depth + 1, front: "south" });
      if (top > BORDER) rows.push({ z: z0, front: "north" });
      for (const { z, front } of rows)
        for (let x = x0; x + 2 <= x1; ) {
          const width = Math.min(3 + Math.floor(rng() * 3), x1 - x + 1);
          each(x, x + width - 1, z, z + depth - 1, (hx, hz) => (things[at(hx, hz)] = "building"));
          const shop = (Object.keys(SHOPS) as Shop[]).find((s) => SHOPS[s].x === x && SHOPS[s].z === z) ?? null;
          houses.push({ x, z, width, depth, front, height: 1.5 + rng() * 0.8, shop });
          x += width + 1;
        }
      // Gardens in what is left.
      each(x0, x1, z0, z1, (x, z) => {
        if (things[at(x, z)] || ground[at(x, z)] !== "grass") return;
        const r = rng();
        if (r < 0.1) things[at(x, z)] = "tree";
        else if (r < 0.16) things[at(x, z)] = "bush";
        else if (r < 0.32) things[at(x, z)] = "flowers";
      });
    }

  // Nothing stands in front of a shop's door, or on the way out of it.
  const kept = new Set<number>();
  for (const house of houses) {
    if (!house.shop) continue;
    const door = doorOf(house);
    for (const x of [door.x - 0.3, door.x + 0.3]) for (const z of [door.z, door.z + 1]) kept.add(at(Math.floor(x), Math.floor(z)));
  }
  const cafe = houses.find((h) => h.shop === "cafe")!;
  // The first is a little to the west, so whoever sits there leaves the
  // door clear.
  const tableZ = cafe.z + cafe.depth + 0.5;
  const tables = [
    { x: cafe.x - 0.3, z: tableZ },
    { x: cafe.x + cafe.width - 0.5, z: tableZ },
  ];
  for (const x of [cafe.x - 1, cafe.x, cafe.x + cafe.width - 1]) things[at(x, cafe.z + cafe.depth)] = "solid";
  const lamps: Spot[] = [];
  each(...inside, (x, z) => {
    if (ground[at(x, z)] !== "pavement" || things[at(x, z)] || kept.has(at(x, z)) || (x * 7 + z * 3) % 9) return;
    things[at(x, z)] = "solid";
    lamps.push(middle([x, z]));
  });
  return { map: { width: WIDTH, depth: DEPTH, ground, things, start: START }, houses, lamps, benches: BENCHES.map(middle), tables };
}

let made: Town | undefined;
export const townPlan = (): Town => (made = made ?? build());

const houseOf = (shop: Shop) => townPlan().houses.find((h) => h.shop === shop)!;

/** Where Leo stands when he comes out of a building into the town. */
export const outsideShop = (shop: Shop): Stance => outsideOf(houseOf(shop));

/** The buildings that are open. The rest say so on a board. */
const OPEN: readonly (Shop & PlaceId)[] = ["home", "bakery", "workshop", "school", "cafe", "toys"];
/** Every room in town has this many rows of floor. */
const ROOM_ROWS = 9;

/** How far from the middle of a table someone on its stool sits. */
const SEAT = 0.58;

/** Leo's mum and dad, having coffee outside. */
function parents(): Person[] {
  const [{ x, z }] = townPlan().tables;
  return [
    {
      name: strings3d.mum,
      x: x - SEAT,
      z,
      face: Math.PI / 2,
      look: {
        hair: "#1a1210",
        skin: "#f0c8a6",
        top: "#f3e6e8",
        cardigan: "#d9778f",
        trousers: "#3b4a6b",
        shoes: "#e8e2da",
        lips: "#c9636e",
        cheeks: "#f08a8a",
        longHair: true,
        sitting: true,
        mug: true,
      },
      lines: strings3d.mumLines,
      family: true,
    },
    {
      name: strings3d.dad,
      x: x + SEAT,
      z,
      face: -Math.PI / 2,
      look: {
        hair: "#5a3e28",
        skin: "#f1c3a0",
        top: "#3f6f56",
        collar: "#dfe8f2",
        trousers: "#5d5b55",
        eyes: "#3b5a7a",
        beard: true,
        glasses: true,
        sitting: true,
        mug: true,
      },
      lines: strings3d.dadLines,
      family: true,
    },
  ];
}

export const town = (): Place => ({
  id: "town",
  name: strings3d.town,
  map: townPlan().map,
  exits: [
    { kind: "stone", x: 25.5, z: 23.5, to: "city", arrive: { x: 14.5, z: 23.8, face: 0 } },
      { kind: "stone", ...TO_FOREST, to: "forest", arrive: { x: 12.5, z: 24.5, face: 0 } },
    { kind: "stone", ...TO_DESERT, to: "desert", arrive: { x: 8.5, z: 24.5, face: 0 } },
    ...OPEN.map((shop) => wayInto(houseOf(shop), shop, roomEntrance(ROOM_ROWS))),
  ],
  stations: rideStations(),
  people: parents(),
  ball: PARK_BALL,
});
