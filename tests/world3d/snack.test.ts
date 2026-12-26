import { describe, expect, it } from "vitest";
import { createWorld3d, NO_INPUT, stationNear, stepWorld3d } from "../../src/world3d/rules";
import { hintFor } from "../../src/world3d/hints";
import { MAX_HALVES } from "../../src/world3d/rules/hearts";
import { getPlace } from "../../src/world3d/rules/places";

const [{ x, z }] = getPlace("cafe").stations;
const press = { ...NO_INPUT, grab: true };
const withHalves = (halves: number) => {
  const world = createWorld3d("cafe", { x, z, face: Math.PI });
  return { ...world, leo: { ...world.leo, halves } };
};
const low = () => 0;
const high = () => 0.9;

describe("a cookie from the coffee shop", () => {
  it("gives a heart back", () => {
    const { state, events } = stepWorld3d(withHalves(1), press, 0.05, low);
    expect(state.leo.halves).toBe(3);
    expect(events).toEqual([{ type: "healed" }, { type: "ate", snack: "cookie", healed: true }]);
  });

  it("gives half a heart when only that is missing", () => {
    expect(stepWorld3d(withHalves(MAX_HALVES - 1), press, 0.05).state.leo.halves).toBe(MAX_HALVES);
  });

  it("can be eaten with full hearts, for nothing but the taste", () => {
    const { state, events } = stepWorld3d(withHalves(MAX_HALVES), press, 0.05, high);
    expect(state.leo.halves).toBe(MAX_HALVES);
    expect(events).toEqual([{ type: "ate", snack: "biscotti", healed: false }]);
  });

  it("has a wait before the next, with no hint meanwhile", () => {
    const first = stepWorld3d(withHalves(1), press, 0.05).state;
    expect(hintFor(first)).toBeNull();
    const soon = stepWorld3d(first, press, 1);
    expect(soon.events).toEqual([]);
    const later = stepWorld3d(soon.state, NO_INPUT, 1.5).state;
    expect(hintFor(later)).toBe(stationNear(later)!.hint);
    expect(stepWorld3d(later, press, 0.05).events.map((e) => e.type)).toEqual(["healed", "ate"]);
  });
});
