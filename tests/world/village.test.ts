import { describe, expect, it } from "vitest";
import { canEnterBuilding, village } from "../../src/world/village";

describe("village", () => {
  it("has the school between the shop and the Number Mill", () => {
    const across = [...village].sort((a, b) => a.spot.x - b.spot.x);
    expect(across.map((b) => b.kind)).toEqual(["shop", "dojo", "mill"]);
    expect(new Set(village.map((b) => b.id)).size).toBe(village.length);
  });

  it("lets every building be entered, but not one still to be built", () => {
    expect(village.filter(canEnterBuilding).map((b) => b.id)).toEqual(["shop", "dojo", "mill"]);
    expect(canEnterBuilding({ ...village[0], kind: "comingSoon" })).toBe(false);
  });
});
