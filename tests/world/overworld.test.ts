import { describe, expect, it } from "vitest";
import { forest, overworld, placeStatus, type Place, type Region } from "../../src/world";

const second: Region = {
  id: "second",
  rooms: [{ id: "x", subject: "math" }],
  boss: { id: "second-boss", ready: true, waves: ["math"] },
};

describe("overworld", () => {
  it("lists the forest, volcano, sea, ice mountain and final area", () => {
    expect(overworld.map((p) => p.id)).toEqual(["forest", "volcano", "sea", "ice", "final"]);
    expect(overworld.map((p) => p.kind)).toEqual(["region", "comingSoon", "comingSoon", "comingSoon", "final"]);
    expect(overworld[0]).toEqual({ id: "forest", kind: "region", region: forest });
  });

  it("opens the forest and shows it cleared once its boss is beaten", () => {
    const place = overworld[0];
    expect(placeStatus(place, [])).toBe("open");
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3"])).toBe("open");
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3", "forest-boss"])).toBe("cleared");
  });

  it("shows places without a region yet as coming soon", () => {
    const [, volcano, sea, ice] = overworld;
    for (const p of [volcano, sea, ice]) expect(placeStatus(p, ["forest-boss"])).toBe("comingSoon");
  });

  it("keeps the final area locked", () => {
    expect(placeStatus(overworld[4], ["forest-boss"])).toBe("locked");
  });

  it("judges any region's place by that region's boss", () => {
    const place: Place = { id: "second", kind: "region", region: second };
    expect(placeStatus(place, ["forest-boss"])).toBe("open");
    expect(placeStatus(place, ["second-boss"])).toBe("cleared");
  });
});
