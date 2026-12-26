// Inside the Kanji Workshop.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";
import { outsideShop } from "./town";

export const workshop = (): Place =>
  room({
    id: "workshop",
    name: strings3d.workshop,
    floor: [
      ".##.........",
      ".........#..",
      "....####....",
      "............",
      "............",
      "............",
      ".##.......##",
      "..........##",
      "............",
    ],
    stations: [{ x: 7, z: 4.55, reach: 1.1, hint: strings3d.buildKanji, use: { type: "open", screen: "workshop" } }],
    people: [
      {
        name: strings3d.woodworker,
        x: 10.3,
        z: 2.3,
        face: -0.4,
        look: { hair: "#c9c4bc", skin: "#eec29c", top: "#4a5a7a", trousers: "#3a3a40", beard: true },
        lines: strings3d.woodworkerLines,
      },
    ],
    out: { to: "town", arrive: outsideShop("workshop") },
  });
