import { describe, expect, it } from "vitest";
import { canEnterBuilding, village } from "../../src/world/village";

describe("village", () => {
  it("has the school between the shop and the Number Mill at the back, and the bakery and workshop in front", () => {
    const across = (row: typeof village) => [...row].sort((a, b) => a.spot.x - b.spot.x).map((b) => b.id);
    expect(across(village.filter((b) => b.spot.y < 60))).toEqual(["shop", "dojo", "mill"]);
    expect(across(village.filter((b) => b.spot.y >= 60))).toEqual(["bakery", "workshop"]);
    expect(new Set(village.map((b) => b.id)).size).toBe(village.length);
  });

  it("lets every building be entered, but not one still to be built", () => {
    expect(village.filter(canEnterBuilding).map((b) => b.id)).toEqual(["shop", "dojo", "mill", "bakery", "workshop"]);
    expect(canEnterBuilding({ ...village[0], kind: "comingSoon" })).toBe(false);
  });
});
