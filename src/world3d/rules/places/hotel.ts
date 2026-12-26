// Inside the Grand Hotel: the lobby, and Leo's room upstairs. The stairs
// and the lift both go up and down between them.

import { strings3d } from "../../../text/world3d";
import type { Place } from "../types";
import { OUTSIDE_HOTEL } from "./city";
import { room, roomEntrance } from "./room";

const LOBBY_ROWS = 12;
const LOBBY_WIDTH = 16;
/** Where Leo comes in from the street. */
export const LOBBY_ENTRANCE = roomEntrance(LOBBY_ROWS, LOBBY_WIDTH);

/** The middles of the lift doors, in the back walls. */
export const LOBBY_LIFT = { x: 4.75, z: 1.4 };
export const SUITE_LIFT = { x: 12, z: 1.4 };
/** The door to Leo's room, at the top of the stairs. */
export const STAIRS_TOP = { x: 14.5, z: 1.35 };
const SUITE_ROWS = 9;

/** The stairs are the three open squares between two solid columns on the
 *  right. How high they are is up to the drawing. */
export const lobby = (): Place => ({
  ...room({
    id: "lobby",
    name: strings3d.hotel.lobby,
    floor: [
      "###..#######...#",
      "...........#...#",
      "..#........#...#",
      ".###.......#...#",
      ".....###...#...#",
      "......#....#...#",
      "...........#...#",
      "...........#...#",
      "...........#...#",
      "...............#",
      "................",
      "#..............#",
    ],
    out: { to: "city", arrive: OUTSIDE_HOTEL },
    exits: [
      { kind: "door", ...STAIRS_TOP, to: "suite", arrive: roomEntrance(SUITE_ROWS) },
      { kind: "elevator", ...LOBBY_LIFT, to: "suite", arrive: { x: SUITE_LIFT.x, z: 2.6, face: 0 } },
    ],
    people: [
      {
        x: 3.5,
        z: 3.6,
        face: 0,
        name: strings3d.hotel.receptionist,
        look: { hair: "#1c1412", skin: "#f0c8a0", top: "#2f3b6b", trousers: "#1f1f28", longHair: true },
        lines: strings3d.hotel.receptionistSays,
      },
    ],
  }),
  // It is bigger than other rooms, so the camera goes along with him a little.
  camera: { x: 9, z: 6.7 },
  roam: { x: 1.5, z: 2.1 },
});

export const suite = (): Place =>
  room({
    id: "suite",
    name: strings3d.hotel.suite,
    floor: [
      "####....##..",
      "###.........",
      "###.........",
      "...........#",
      "...........#",
      "...........#",
      ".........#..",
      ".#..........",
      "............",
    ],
    out: { to: "lobby", arrive: { x: STAIRS_TOP.x, z: 2.6, face: 0 } },
    stations: [{ x: 4.55, z: 3.3, reach: 1.2, hint: strings3d.sleep, use: { type: "sleep", bed: { x: 2.5, z: 2.95, height: 0.66 } } }],
    dogBed: { x: 4.2, z: 5.6, face: -0.6 },
    exits: [{ kind: "elevator", ...SUITE_LIFT, to: "lobby", arrive: { x: LOBBY_LIFT.x, z: 2.6, face: 0 } }],
  });
