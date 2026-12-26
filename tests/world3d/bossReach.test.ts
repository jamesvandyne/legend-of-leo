import { describe, expect, it } from "vitest";
import { seededRng } from "../../src/world3d/rules/noise";
import { createWorld3d, NO_INPUT, stepWorld3d } from "../../src/world3d/rules";
import { reachableFrom } from "../../src/world3d/rules/map";
import { getPlace } from "../../src/world3d/rules/places";

describe.each(["forest", "desert"] as const)("the boss of the %s", (id) => {
  it("gets to Leo wherever he stands", () => {
    const { map } = getPlace(id);
    const open = [...reachableFrom(map, map.start)];
    const missed: string[] = [];
    for (let seed = 0; seed < 60; seed++) {
      const rng = seededRng(seed + 1);
      const square = open[Math.floor(rng() * open.length)];
      const at = { x: (square % map.width) + 0.5, z: Math.floor(square / map.width) + 0.5, face: 0 };
      let world = createWorld3d(id, at);
      world = { ...world, here: { ...world.here, stage: "boss", fresh: false, wait: 0.1 } };
      let reached = false;
      for (let i = 0; i < 1200 && !reached; i++) {
        const next = stepWorld3d(world, NO_INPUT, 0.05, rng);
        world = next.state;
        reached = next.events.some((e) => e.type === "hurt" || e.type === "asked");
      }
      if (!reached) missed.push(`${at.x},${at.z}`);
    }
    expect(missed).toEqual([]);
  });
});
