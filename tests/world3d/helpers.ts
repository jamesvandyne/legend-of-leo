import type { Rng } from "../../src/rng";
import { createWorld3d, NO_INPUT, stepWorld3d, type Foe, type Input, type Place, type World3dEvent, type World3dState } from "../../src/world3d/rules";
import { newFoe } from "../../src/world3d/rules/foes/spawn";
import { mapFromText } from "../../src/world3d/rules/map";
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

/** An empty field `width` by `depth` squares, with Leo at a spot and these
 *  monsters around him. */
export function fieldWith(foes: readonly (Partial<Foe> & Pick<Foe, "kind" | "x" | "z">)[], leo: Partial<World3dState["leo"]> = {}, rows = OPEN): World3dState {
  const at = { x: 10.5, z: 6.5, face: Math.PI / 2, ...leo };
  const world = createWorld3d(drawnPlace(rows, { foes: { groups: [{ kind: "slime", count: 1, away: 3 }] } }), at);
  return {
    ...world,
    leo: { ...world.leo, ...at },
    nextId: 100,
    here: {
      ...world.here,
      stage: "foes",
      fresh: false,
      foes: foes.map((f, i) => ({ ...newFoe(f.kind, i + 1, f, () => 0.5), ...f })),
    },
  };
}
export const OPEN = Array.from({ length: 13 }, (_, z) => (z === 6 ? "L" : ".") + ".".repeat(20));

/** Play some seconds at 60 frames a second. A press counts on the first. */
export function playFor(state: World3dState, input: Partial<Input>, seconds: number, rng: Rng = () => 0.5) {
  const events: World3dEvent[] = [];
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    const presses = i ? { jump: false, swing: false, grab: false } : {};
    const next = stepWorld3d(state, { ...NO_INPUT, ...input, ...presses }, 1 / 60, rng);
    state = next.state;
    events.push(...next.events);
  }
  // Sophie barks whenever a monster is near, which most tests aren't about.
  const types = events.map((e) => e.type).filter((type) => type !== "barked" && type !== "caughtUp");
  return { state, events, types };
}
