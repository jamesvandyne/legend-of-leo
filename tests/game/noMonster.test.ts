import { describe, expect, it } from "vitest";
import { createRoom, dojoConfig, step } from "../../src/game";

describe("a room without a monster", () => {
  it("has no monster, and a wrong munch costs no heart", () => {
    const state = createRoom({ cells: Array(12).fill("x"), isCorrect: () => false }, 0, dojoConfig);
    expect(state.monster).toBe(-1);
    const next = step(state, { type: "munch" }, 100000, Math.random);
    expect(next.state.hearts).toBe(state.hearts);
    expect(next.events.map((e) => e.type)).toEqual(["munchBad"]);
  });
});
