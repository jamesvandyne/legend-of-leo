import { describe, expect, it } from "vitest";
import { createWorld3d, goTo, type World3dState } from "../../src/world3d/rules";
import { fits } from "../../src/world3d/rules/map";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";
import { playFor } from "./helpers";

const byBall = (face: number): World3dState => createWorld3d("home", { x: 5.2, z: 7.2, face });

describe("fetch", () => {
  it.each([0, 1, 2, 3, 4, 5, 6])("brings the ball back when Leo throws it that way (%d)", (face) => {
    const held = playFor(byBall(face), { grab: true }, 0.1).state;
    expect(held.ball?.state).toBe("held");
    const { state, types } = playFor(held, { grab: true }, 12);
    expect(types).toContain("ballThrown");
    expect(types).toContain("ballFetched");
    expect(state.ball).toMatchObject({ state: "resting", thrown: null });
    expect(Math.hypot(state.ball!.x - state.leo.x, state.ball!.z - state.leo.z)).toBeLessThan(2.2);
    expect(fits(state.place.map, state.sophie.x, state.sophie.z, 0.2)).toBe(true);
    expect(state.sophie.task).toBeNull();
  });
});

it("the ball is in the place Leo goes to, and not where he comes from", () => {
  const home = goTo(createWorld3d("town"), "home", { x: 7, z: 9, face: 0 });
  expect(home.ball).toMatchObject(home.place.ball!);
  expect(goTo(home, "bakery", { x: 7, z: 9, face: 0 }).ball).toBeNull();
});

describe("a nap", () => {
  it.each([
    ["home", { x: 3.55, z: 2.4 }],
    ["suite", { x: 4.55, z: 3.3 }],
  ] as const)("is in her own spot in %s while Leo sleeps, and she follows him after", (id, bedside) => {
    const start = createWorld3d(id, { ...bedside, face: 0 });
    const asleep = playFor({ ...start, leo: { ...start.leo, halves: 1 } }, { grab: true }, 3).state;
    expect(asleep.leo.busy).toBe("sleeping");
    const { x, z } = asleep.place.dogBed!;
    expect(asleep.sophie).toMatchObject({ x, z, there: true, task: { type: "nap" } });
    const up = playFor(asleep, { jump: true }, 1).state;
    expect(up.leo.busy).toBeNull();
    expect(up.sophie.task).toBeNull();
    expect(up.leo.halves).toBeGreaterThan(1);
    expect(fits(up.place.map, up.leo.x, up.leo.z, LEO_RADIUS)).toBe(true);
  });
});
