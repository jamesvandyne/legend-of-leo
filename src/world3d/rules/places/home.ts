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
    out: { to: "town", arrive: outsideShop("home") },
  });
