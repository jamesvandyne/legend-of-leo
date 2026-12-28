import { describe, expect, it } from "vitest";
import { createWorld3d } from "../../src/world3d/rules";
import { spendGems } from "../../src/world3d/rules/purse";

describe("Leo's gems", () => {
  const world = { ...createWorld3d("arcade"), gems: 3 };

  it("pay a price he can afford, down to the last one", () => {
    expect(spendGems(world, 1)).toEqual({ ...world, gems: 2 });
    expect(spendGems(world, 3)).toEqual({ ...world, gems: 0 });
  });

  it("stay as they are when there aren't enough", () => {
    expect(spendGems(world, 4)).toBeNull();
    expect(world.gems).toBe(3);
  });
});
