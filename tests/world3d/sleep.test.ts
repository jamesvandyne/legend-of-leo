import { describe, expect, it } from "vitest";
import { createWorld3d, NO_INPUT, stepWorld3d, type Input, type World3dEvent, type World3dState } from "../../src/world3d/rules";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";

const press = { ...NO_INPUT, grab: true };
const bedside = { x: 3.55, z: 2.4, face: 0 };

function play(state: World3dState, input: Input, seconds: number) {
  const { state: next, events } = stepWorld3d(state, input, seconds);
  return { world: next, events: events.map((e: World3dEvent) => e.type) };
}
const withHalves = (halves: number) => {
  const world = createWorld3d("home", bedside);
  return play({ ...world, leo: { ...world.leo, halves } }, press, 0.05).world;
};

describe("sleeping", () => {
  it("puts Leo in bed, where he stays", () => {
    const { leo } = play(withHalves(2), NO_INPUT, 0.5).world;
    expect(leo).toMatchObject({ busy: "sleeping", x: 2, z: 2.95, height: 0.62 });
  });

  it("gives half a heart at a time", () => {
    const world = withHalves(2);
    expect(play(world, NO_INPUT, 1).world.leo.halves).toBe(2);
    expect(play(world, NO_INPUT, 1.2).world.leo.halves).toBe(3);
    expect(play(world, NO_INPUT, 2.3).world.leo.halves).toBe(4);
  });

  it("ends by itself a little after his hearts are full", () => {
    const { world, events } = play(withHalves(MAX_HALVES - 2), NO_INPUT, 6);
    expect(events).toEqual(["healed", "healed", "rested", "awake"]);
    expect(world.leo).toMatchObject({ busy: null, x: bedside.x, z: bedside.z, height: 0, halves: MAX_HALVES });
    expect(world.sleep).toBeNull();
  });

  it("is a nap with every heart already there", () => {
    const { state, events } = stepWorld3d(withHalves(MAX_HALVES), NO_INPUT, 2.5);
    expect(events).toEqual([{ type: "awake" }]);
    expect(state.leo.busy).toBeNull();
    const world = createWorld3d("home", bedside);
    expect(stepWorld3d(world, press, 0.1).events).toEqual([{ type: "asleep" }, { type: "rested", nap: true }]);
  });

  it.each([{ grab: true }, { jump: true }, { swing: true }, { x: -1 }, { z: 1 }])("ends with any press: %o", (input) => {
    const settled = play(withHalves(1), NO_INPUT, 0.5).world;
    const { world, events } = play(settled, { ...NO_INPUT, ...input }, 0.05);
    expect(events).toEqual(["awake"]);
    expect(world.leo).toMatchObject({ busy: null, x: bedside.x, z: bedside.z });
  });

  it("isn't ended by the press that began it", () => {
    expect(play(withHalves(1), press, 0.2).world.leo.busy).toBe("sleeping");
  });
});
