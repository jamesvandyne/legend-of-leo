import { describe, expect, it } from "vitest";
import { canEnterBuilding, village } from "../../src/world/village";

describe("village", () => {
  it("has the school between the shop and a building that is coming soon", () => {
    const across = [...village].sort((a, b) => a.spot.x - b.spot.x);
    expect(across.map((b) => b.kind)).toEqual(["shop", "dojo", "comingSoon"]);
    expect(new Set(village.map((b) => b.id)).size).toBe(village.length);
  });

  it("lets the shop and the school be entered", () => {
    expect(village.filter(canEnterBuilding).map((b) => b.id)).toEqual(["shop", "dojo"]);
  });
});
