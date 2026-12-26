// Leo's own room.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";
import { outsideShop } from "./town";

export const home = (): Place =>
  room({
    id: "home",
    name: strings3d.home,
    floor: [
      "##......###.",
      "##..........",
      "##.........#",
      "...........#",
      "...........#",
      "............",
      "#...........",
      "............",
      "...........#",
    ],
    stations: [
      { x: 3.55, z: 2.4, reach: 1.2, hint: strings3d.sleep, use: { type: "sleep", bed: { x: 2, z: 2.95, height: 0.62 } } },
    ],
    ball: { x: 4.6, z: 7.2 },
    dogBed: { x: 4.6, z: 2.4, face: -0.6 },
    out: { to: "town", arrive: outsideShop("home") },
  });
