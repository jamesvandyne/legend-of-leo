// Inside the coffee shop.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";
import { outsideShop } from "./town";

export const cafe = (): Place =>
  room({
    id: "cafe",
    name: strings3d.cafe,
    floor: [
      ".....#......",
      ".########..#",
      "............",
      "............",
      "............",
      ".........#..",
      "..#.........",
      ".........#..",
      "#...........",
    ],
    stations: [{ x: 8.7, z: 3.45, reach: 1, hint: strings3d.takeCookie, use: { type: "snack" } }],
    people: [
      {
        name: strings3d.barista,
        x: 6,
        z: 1.6,
        face: 0,
        look: { hair: "#3a2214", skin: "#eec29c", top: "#f2ede4", trousers: "#2b2b30", apron: "#6b4226", longHair: true },
        lines: strings3d.baristaLines,
      },
    ],
    out: { to: "town", arrive: outsideShop("cafe") },
  });
