import { mapFromText } from "../../src/world3d/rules/map";
import type { Place } from "../../src/world3d/rules";
import { strings3d } from "../../src/text/world3d";

/** A place from a drawing: # tree, o bush, r rock, * flowers, x solid,
 *  ~ water, . grass, L Leo. */
export function drawnPlace(rows: readonly string[], more: Partial<Place> = {}): Place {
  const map = mapFromText(
    rows,
    {
      "#": { thing: "tree" },
      o: { thing: "bush" },
      r: { thing: "rock" },
      "*": { thing: "flowers" },
      x: { thing: "solid" },
      "~": { ground: "water" },
    },
    "grass",
  );
  return { id: "forest", name: strings3d.forest, map, exits: [], stations: [], people: [], ...more };
}
