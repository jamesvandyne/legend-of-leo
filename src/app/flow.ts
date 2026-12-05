// Where play goes when a room ends: the choices on the win and lose panels,
// and where "Next" leads.

import type { Region } from "../world";

/** Where the current room came from: a room on the map, a region's boss,
 *  the Ink King in the final area, or free play. */
export type Route =
  | { kind: "map"; region: Region; roomId: string }
  | { kind: "boss"; region: Region }
  | { kind: "final" }
  | { kind: "free" };

/** A button on the panel at the end of a room. */
export type EndChoice = "next" | "again" | "map" | "world";

/** The panel's buttons, the one to press first leading: going on after a
 *  win, trying again after a loss. Free play and the final area have no map,
 *  so they lead back to the world instead; after beating the Ink King, Next
 *  already goes there. */
export function endChoices(route: Route, won: boolean): EndChoice[] {
  const back: EndChoice = route.kind === "free" || route.kind === "final" ? "world" : "map";
  if (!won) return ["again", back];
  if (route.kind === "final") return ["next", "again"];
  return route.kind === "free" ? ["next", back] : ["next", back, "again"];
}

/** Where "Next" leads: the next room in the region, the boss after the last
 *  room, the world map after a boss or the Ink King, and another room in free play. */
export function nextRoute(route: Route): Route | "world" {
  if (route.kind === "free") return route;
  if (route.kind === "boss" || route.kind === "final") return "world";
  const { region } = route;
  const i = region.rooms.findIndex((r) => r.id === route.roomId);
  const next = region.rooms[i + 1];
  return next ? { kind: "map", region, roomId: next.id } : { kind: "boss", region };
}
