// Skyline City: streets in a grid, with skyscrapers, a hotel, a park and a
// plaza with a statue between them.

import { strings3d } from "../../../text/world3d";
import { roomEntrance } from "./room";
import type { Ground, Thing, WorldMap } from "../map";
import { hash, seededRng } from "../noise";
import type { Person, Place, Spot } from "../types";
import { LOBBY_ENTRANCE } from "./hotel";

const WIDTH = 64;
const DEPTH = 48;
/** Squares at the edge under the buildings that close the city in. */
const BORDER = 2;
/** The first and last square across each street. */
export const STREETS_SOUTH = [[10, 12], [26, 28], [42, 44], [56, 58]] as const;
export const STREETS_EAST = [[10, 12], [24, 26], [38, 40]] as const;
/** The first and last square of each block between the streets. */
const BLOCKS_X = [[2, 9], [13, 25], [29, 41], [45, 55], [59, 61]] as const;
const BLOCKS_Z = [[2, 9], [13, 23], [27, 37], [41, 45]] as const;

/** A building's walls, and how tall it is. */
export interface Tower {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly tall: number;
  /** Which of the city's six kinds of wall it has. */
  readonly wall: number;
}

export interface CityPlan {
  readonly map: WorldMap;
  readonly towers: readonly Tower[];
  readonly hotel: Tower;
  readonly arcade: Tower;
  /** The middles of the squares they stand on. */
  readonly lamps: readonly Spot[];
  readonly trafficLights: readonly Spot[];
  readonly benches: readonly Spot[];
}

/** The hotel's door, in the middle of its front, and the spot before it. */
export const HOTEL_DOOR = { x: 19.5, z: 22.4 };
export const OUTSIDE_HOTEL = { x: 19.5, z: 23.7, face: 0 };
export const STATUE = { x: 50.5, z: 32.5 };
export const HOT_DOG_CART = { x: 33.5, z: 23.5 };
/** Beside the road, pointing the way to the arcade. */
export const ARCADE_DOOR = { x: 22.5, z: 37.4 };
export const ARCADE_SIGN = { x: 22.7, z: 27.4 };
/** The hotel's plants, either side of its door. */
export const HOTEL_PLANTS = [{ x: 17.5, z: 22.5 }, { x: 22.5, z: 22.5 }];
const DOORMAN = { x: 21.5, z: 22.6 };
const HOT_DOG_SELLER = { x: 34.5, z: 23.5 };

let plan: CityPlan | undefined;

/** The city, planned the first time it is needed. */
export function cityPlan(): CityPlan {
  return (plan ??= makePlan());
}

function makePlan(): CityPlan {
  const rng = seededRng(21);
  const ground = new Array<Ground>(WIDTH * DEPTH).fill("pavement");
  const things = new Array<Thing | null>(WIDTH * DEPTH).fill(null);
  const at = (x: number, z: number) => z * WIDTH + x;
  const middle = (x: number, z: number): Spot => ({ x: x + 0.5, z: z + 0.5 });
  const each = (x0: number, z0: number, x1: number, z1: number, visit: (x: number, z: number, square: number) => void) => {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) visit(x, z, at(x, z));
  };

  each(0, 0, WIDTH - 1, DEPTH - 1, (x, z, i) => {
    if (x < BORDER || z < BORDER || x >= WIDTH - BORDER || z >= DEPTH - BORDER) things[i] = "building";
    else if (STREETS_SOUTH.some(([a, b]) => x >= a && x <= b) || STREETS_EAST.some(([a, b]) => z >= a && z <= b)) ground[i] = "road";
  });

  const towers: Tower[] = [];
  const benches: Spot[] = [];
  const bench = (x: number, z: number) => {
    things[at(x, z)] = "solid";
    benches.push(middle(x, z));
  };
  let hotel: Tower | undefined;
  for (const [left, right] of BLOCKS_X)
    for (const [back, front] of BLOCKS_Z) {
      // Inside the pavement that runs along the streets.
      const x0 = left > BORDER ? left + 1 : left;
      const x1 = right < WIDTH - BORDER - 1 ? right - 1 : right;
      const z0 = back > BORDER ? back + 1 : back;
      const z1 = front < DEPTH - BORDER - 1 ? front - 1 : front;
      if (left === 13 && back === 13) {
        each(x0, z1, x1, z1, (_x, _z, i) => (ground[i] = "plaza"));
        each(x0 + 1, z0, x1 - 1, z1 - 1, (_x, _z, i) => (things[i] = "building"));
        hotel = { x: x0 + 1, z: z0, width: x1 - x0 - 1, depth: z1 - z0, tall: 7.2, wall: 0 };
      } else if (left === 29 && back === 13) {
        each(x0, z0, x1, z1, (x, z, i) => {
          ground[i] = "grass";
          if (((x - 37) / 2.4) ** 2 + ((z - 19.5) / 1.8) ** 2 < 1) ground[i] = "water";
          else if (x === 34 || z === 17) ground[i] = "plaza";
          else {
            const r = rng();
            if (r < 0.16) things[i] = "tree";
            else if (r < 0.24) things[i] = "flowers";
          }
        });
        bench(32, 17);
        bench(36, 16);
      } else if (left === 45 && back === 27) {
        each(x0, z0, x1, z1, (_x, _z, i) => (ground[i] = "plaza"));
        each(48, 30, 52, 34, (_x, _z, i) => (things[i] = "flowers"));
        each(49, 31, 51, 33, (_x, _z, i) => (things[i] = "solid"));
        for (const [x, z] of [[47, 29], [53, 29], [47, 35], [53, 35]]) things[at(x, z)] = "tree";
        bench(50, 29);
        bench(50, 35);
      } else {
        // Deep blocks have two rows of buildings, back to back.
        const deep = z1 - z0 + 1;
        const half = z0 + Math.floor(deep / 2);
        for (const [r0, r1] of deep >= 8 ? [[z0, half - 1], [half, z1]] : [[z0, z1]])
          for (let x = x0; x <= x1; ) {
            let width = 3 + Math.floor(rng() * 4);
            if (x1 - x + 1 - width < 3) width = x1 - x + 1;
            each(x, r0, x + width - 1, r1, (_x, _z, i) => (things[i] = "building"));
            towers.push({ x, z: r0, width, depth: r1 - r0 + 1, tall: 3.5 + rng() * 5.5, wall: Math.floor(rng() * 6) });
            x += width;
          }
      }
    }

  const lamps: Spot[] = [];
  each(BORDER, BORDER, WIDTH - BORDER - 1, DEPTH - BORDER - 1, (x, z, i) => {
    if (ground[i] !== "pavement" || things[i] || (x * 7 + z * 3) % 11) return;
    things[i] = "solid";
    lamps.push(middle(x, z));
  });
  const trafficLights = STREETS_SOUTH.flatMap(([x]) => STREETS_EAST.map(([z]) => middle(x - 1, z - 1)));
  for (const { x, z } of [...trafficLights, ...HOTEL_PLANTS, HOT_DOG_CART, ARCADE_SIGN, DOORMAN, HOT_DOG_SELLER])
    things[at(Math.floor(x), Math.floor(z))] = "solid";

  // The arcade is the low building across the road from the hotel.
  const chosen = towers.findIndex((t) => t.x === 20 && t.z === 32);
  const arcade: Tower = { ...towers[chosen], tall: 3.4, wall: 4 };
  towers.splice(chosen, 1);

  return {
    map: { width: WIDTH, depth: DEPTH, ground, things, start: { x: 20.5, z: 25.5 } },
    towers,
    hotel: hotel!,
    arcade,
    lamps,
    trafficLights,
    benches,
  };
}

/** The buildings round the edge of the map, so nobody sees past it: low
 *  along the south, where the camera looks over them. */
export function cityEdge(): { south: Tower[]; rest: Tower[] } {
  const south: Tower[] = [];
  const rest: Tower[] = [];
  for (let z = 0; z < DEPTH; z += 4) {
    const wall = z % 6;
    const depth = Math.min(4, DEPTH - z);
    rest.push({ x: 0, z, width: BORDER, depth, tall: 5 + hash(z, 1) * 5, wall });
    rest.push({ x: WIDTH - BORDER, z, width: BORDER, depth, tall: 5 + hash(z, 2) * 5, wall: (z + 2) % 6 });
  }
  for (let x = BORDER; x < WIDTH - BORDER; x += 4) {
    const width = Math.min(4, WIDTH - BORDER - x);
    rest.push({ x, z: 0, width, depth: BORDER, tall: 6 + hash(x, 3) * 6, wall: x % 6 });
    south.push({ x, z: DEPTH - BORDER, width, depth: BORDER, tall: 1.6, wall: (x + 3) % 6 });
  }
  // More of the city, further away.
  for (let z = -8; z < DEPTH; z += 4)
    for (let x = -8; x < WIDTH + 8; x += 4)
      if (x + 4 <= 0 || x >= WIDTH || z + 4 <= 0)
        rest.push({ x: x + 0.2, z: z + 0.2, width: 3.6, depth: 3.6, tall: 6 + hash(x + 40, z + 40) * 9, wall: (((x + z) / 4) % 6 + 6) % 6 });
  return { south, rest };
}

const people = (): Person[] => [
  {
    ...DOORMAN,
    face: 0,
    name: strings3d.city.doorman,
    look: { hair: "#2b1d14", skin: "#f0c8a0", top: "#8a1c24", trousers: "#1f1f28", hat: "#8a1c24" },
    lines: strings3d.city.doormanSays,
  },
  {
    ...HOT_DOG_SELLER,
    face: 0,
    name: strings3d.city.hotDogSeller,
    look: { hair: "#3a2a20", skin: "#d9a47a", top: "#f2f2f2", trousers: "#3b4a6b", hat: "#c0392b" },
    lines: strings3d.city.hotDogSellerSays,
  },
];

export const city = (): Place => ({
  id: "city",
  name: strings3d.city.name,
  map: cityPlan().map,
  exits: [
    { kind: "stone", x: 14.5, z: 22.7, to: "town", arrive: { x: 25.5, z: 24.7, face: 0 } },
    { kind: "door", ...HOTEL_DOOR, to: "lobby", arrive: LOBBY_ENTRANCE },
    { kind: "door", ...ARCADE_DOOR, to: "arcade", arrive: roomEntrance(9) },
  ],
  stations: [],
  people: people(),
});
