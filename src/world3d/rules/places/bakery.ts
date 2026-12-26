// Inside the Word Bakery.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";
import { outsideShop } from "./town";

export const bakery = (): Place =>
  room({
    id: "bakery",
    name: strings3d.bakery,
    floor: [
      "###.....####",
      "###...#.....",
      "....####....",
      "............",
      "............",
      "............",
      ".##.........",
      ".#........##",
      "............",
    ],
    stations: [{ x: 7, z: 4.4, reach: 1.1, hint: strings3d.bakeWords, use: { type: "open", screen: "bakery" } }],
    people: [
      {
        name: strings3d.baker,
        x: 7.8,
        z: 2.5,
        face: 0,
        look: { hair: "#6b3e2a", skin: "#f1c9a5", top: "#ffffff", trousers: "#4a4a52", hat: "#ffffff", longHair: true },
        lines: strings3d.bakerLines,
      },
    ],
    out: { to: "town", arrive: outsideShop("bakery") },
  });
