// Leo's own room.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { room } from "./room";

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
    out: { to: "forest", arrive: { x: 10.8, z: 23.6, face: Math.PI / 2 } },
  });
