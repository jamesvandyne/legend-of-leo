// Inside the Toy Shop, where two carnival games are played: see fair.ts.

import { strings3d } from "../../../text/world3d";
import { THROW_FROM } from "../cans";
import type { Place } from "../types";
import { MAT } from "../whack";
import { room } from "./room";
import { outsideShop } from "./town";

const { fair: words } = strings3d;

/** Where the sign for Whack-a-Slime stands, in front of its mat. */
export const PODIUM = { x: MAT.x, z: 7.55 };

export const toys = (): Place =>
  room({
    id: "toys",
    name: strings3d.toys,
    floor: [
      ".....##.####",
      "#......#####",
      "#...........",
      "#...........",
      "#...........",
      "..........#.",
      "..##........",
      "............",
      "............",
    ],
    out: { to: "town", arrive: outsideShop("toys") },
    stations: [
      { x: PODIUM.x, z: PODIUM.z + 0.8, reach: 0.8, hint: words.playWhack, use: { type: "play", game: "whack" } },
      { x: THROW_FROM.x, z: THROW_FROM.z, reach: 0.8, hint: words.playCans, use: { type: "play", game: "cans" } },
    ],
    people: [
      {
        name: words.ken,
        look: { hair: "#3a2a1c", top: "#f4c542", trousers: "#3a5a8a", skin: "#eec29c", hat: "#e74c3c" },
        x: 8.2,
        z: 2.4,
        face: -0.3,
        lines: words.kenLines,
      },
    ],
  });
