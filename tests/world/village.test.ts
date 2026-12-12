import { describe, expect, it } from "vitest";
import { canEnterBuilding, village } from "../../src/world/village";

describe("village", () => {
  it("has the school between two buildings that are coming soon", () => {
    const across = [...village].sort((a, b) => a.spot.x - b.spot.x);
    expect(across.map((b) => b.kind)).toEqual(["comingSoon", "dojo", "comingSoon"]);
    expect(new Set(village.map((b) => b.id)).size).toBe(village.length);
  });

  it("lets only the school be entered", () => {
    expect(village.filter(canEnterBuilding).map((b) => b.id)).toEqual(["dojo"]);
  });
});
