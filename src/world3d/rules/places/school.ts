// Inside the Kanji School.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";
import { outsideShop } from "./town";

export const school = (): Place =>
  room({
    id: "school",
    name: strings3d.school,
    floor: [
      "..........##",
      ".....####...",
      "............",
      "............",
      ".####...####",
      "............",
      ".####...####",
      "............",
      "............",
    ],
    stations: [{ x: 7, z: 3.75, reach: 1.1, hint: strings3d.openBook, use: { type: "open", screen: "book" } }],
    people: [
      {
        name: strings3d.teacher,
        x: 9.2,
        z: 2.3,
        face: -0.5,
        look: { hair: "#2a2a2a", skin: "#eec29c", top: "#8a6a4a", trousers: "#3a3a40", cardigan: "#2f6b3f", glasses: true },
        lines: strings3d.teacherLines,
      },
    ],
    out: { to: "town", arrive: outsideShop("school") },
  });
