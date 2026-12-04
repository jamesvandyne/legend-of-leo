// Where play goes when a room ends: the choices on the win and lose panels,
// and where "Next" leads.

import type { Region } from "../world";

/** Where the current room came from: a room on the map, a region's boss, or free play. */
export type Route = { kind: "map"; region: Region; roomId: string } | { kind: "boss"; region: Region } | { kind: "free" };

/** A button on the panel at the end of a room. */
export type EndChoice = "next" | "again" | "map" | "world";

/** The panel's buttons, the one to press first leading: going on after a
 *  win, trying again after a loss. Free play has no map, so it leads back to
 *  the world instead. */
export function endChoices(route: Route, won: boolean): EndChoice[] {
  const back: EndChoice = route.kind === "free" ? "world" : "map";
  if (!won) return ["again", back];
  return route.kind === "free" ? ["next", back] : ["next", back, "again"];
}

/** Where "Next" leads: the next room in the region, the boss after the last
 *  room, the world map after the boss, and another room in free play. */
export function nextRoute(route: Route): Route | "world" {
  if (route.kind === "free") return route;
  if (route.kind === "boss") return "world";
  const { region } = route;
  const i = region.rooms.findIndex((r) => r.id === route.roomId);
  const next = region.rooms[i + 1];
  return next ? { kind: "map", region, roomId: next.id } : { kind: "boss", region };
}
