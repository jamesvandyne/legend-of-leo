// The arcade in Skyline City: a row of machines, some of which can be played.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";

const { arcade: words } = strings3d;

export const arcade = (): Place =>
  room({
    id: "arcade",
    name: words.name,
    floor: [
      ".##########.",
      "............",
      "....#.......",
      "#..........#",
      "#..##.......",
      "...##......#",
      "............",
      "..##........",
      "............",
    ],
    out: { to: "city", arrive: { x: 22.5, z: 38.5, face: 0 } },
    stations: [
      { x: 7, z: 3.2, reach: 1.1, hint: words.playPaddle, use: { type: "open", screen: "paddle" } },
      { x: 11.25, z: 6.6, reach: 1.1, hint: words.playClaw, use: { type: "open", screen: "claw" } },
      { x: 4.8, z: 7.35, reach: 1.1, hint: words.playHockey, use: { type: "open", screen: "hockey" } },
    ],
    people: [
      {
        name: words.max,
        look: { hair: "#d8302f", top: "#1c1c1c", trousers: "#2f3fd8", skin: "#eec29c", glasses: true },
        x: 5.4,
        z: 3.2,
        face: 0.4,
        lines: [words.welcome, words.costsGems, words.tryPaddle, words.tryClaw, words.tryHockey, words.bringFriend],
      },
    ],
  });
