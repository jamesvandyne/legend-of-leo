import { describe, expect, it } from "vitest";
import { canEnterPlace, finalBoss, forest, overworld, placesOpened, placeStars, placeStatus, ice, sea, volcano, type Place, type Region } from "../../src/world";

const allBosses = ["forest-boss", "volcano-boss", "sea-boss", "ice-boss"];

const second: Region = {
  id: "second",
  rooms: [{ id: "x", subject: "math" }],
  boss: { id: "second-boss", ready: true, waves: ["math"] },
};

describe("overworld", () => {
  it("lists the forest, volcano, sea, ice mountain, final area and village", () => {
    expect(overworld.map((p) => p.id)).toEqual(["forest", "volcano", "sea", "ice", "final", "village"]);
    expect(overworld.map((p) => p.kind)).toEqual(["region", "region", "region", "region", "final", "village"]);
    expect(overworld[0]).toEqual({ id: "forest", kind: "region", region: forest });
    expect(overworld[1]).toEqual({ id: "volcano", kind: "region", region: volcano, opensAfter: forest });
    expect(overworld[2]).toEqual({ id: "sea", kind: "region", region: sea, opensAfter: forest });
    expect(overworld[3]).toEqual({ id: "ice", kind: "region", region: ice, opensAfter: forest });
  });

  it("opens the forest and shows it cleared once its boss is beaten", () => {
    const place = overworld[0];
    expect(placeStatus(place, [])).toBe("open");
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3"])).toBe("open");
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3", "forest-boss"])).toBe("cleared");
  });

  it("locks the volcano until the forest boss is beaten", () => {
    const place = overworld[1];
    expect(placeStatus(place, [])).toBe("locked");
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3"])).toBe("locked");
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3", "forest-boss"])).toBe("open");
    expect(canEnterPlace(place, [])).toBe(false);
    expect(canEnterPlace(place, ["forest-boss"])).toBe(true);
  });

  it("opens the volcano for a saved game that already beat the forest boss", () => {
    expect(placeStatus(overworld[1], ["forest-boss"])).toBe("open");
    expect(placeStatus(overworld[1], ["forest-boss", "volcano-boss"])).toBe("cleared");
  });

  it("locks the sea until the forest boss is beaten, also for older saves", () => {
    const place = overworld[2];
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3"])).toBe("locked");
    expect(placeStatus(place, ["forest-boss"])).toBe("open");
    expect(placeStatus(place, ["forest-boss", "sea-boss"])).toBe("cleared");
  });

  it("locks the ice mountain until the forest boss is beaten, also for older saves", () => {
    const place = overworld[3];
    expect(placeStatus(place, ["forest-1", "forest-2", "forest-3"])).toBe("locked");
    expect(placeStatus(place, ["forest-boss"])).toBe("open");
    expect(placeStatus(place, ["forest-boss", "ice-boss"])).toBe("cleared");
  });

  it("shows places without a region yet as coming soon", () => {
    const place: Place = { id: "somewhere", kind: "comingSoon" };
    expect(placeStatus(place, ["forest-boss"])).toBe("comingSoon");
    expect(canEnterPlace(place, ["forest-boss"])).toBe(false);
  });

  it("keeps the final area locked until every region's boss is beaten", () => {
    const final = overworld[4];
    expect(placeStatus(final, [])).toBe("locked");
    expect(placeStatus(final, ["forest-boss", "volcano-boss", "sea-boss"])).toBe("locked");
    expect(placeStatus(final, allBosses)).toBe("open");
    expect(canEnterPlace(final, allBosses)).toBe(true);
  });

  it("opens the final area for an existing save with every boss beaten", () => {
    const saved = ["forest-1", "forest-2", "forest-3", ...allBosses];
    expect(placeStatus(overworld[4], saved)).toBe("open");
  });

  it("shows the final area cleared once the Ink King is beaten", () => {
    expect(placeStatus(overworld[4], [...allBosses, finalBoss.id])).toBe("cleared");
  });

  it("says the final area opened when the last region's boss is beaten", () => {
    const before = ["forest-boss", "volcano-boss", "sea-boss"];
    expect(placesOpened(overworld, before, [...before, "ice-boss"])).toEqual([overworld[4]]);
  });

  it("has the village open from the start and for older saves, and never cleared", () => {
    const place = overworld[5];
    for (const saved of [[], ["forest-1"], ["forest-boss"], [...allBosses, finalBoss.id]]) {
      expect(placeStatus(place, saved)).toBe("open");
      expect(canEnterPlace(place, saved)).toBe(true);
    }
    expect(placesOpened([place], [], allBosses)).toEqual([]);
  });

  it("gives the village no stars", () => {
    expect(placeStars(overworld[5], { "forest-1": { stars: 3, best: 20 } })).toBeNull();
  });

  it("judges any region's place by that region's boss", () => {
    const place: Place = { id: "second", kind: "region", region: second };
    expect(placeStatus(place, ["forest-boss"])).toBe("open");
    expect(placeStatus(place, ["second-boss"])).toBe("cleared");
    const later: Place = { ...place, opensAfter: forest };
    expect(placeStatus(later, ["second-boss"])).toBe("cleared");
  });

  it("tells which places a newly beaten boss opened", () => {
    const rooms = ["forest-1", "forest-2", "forest-3"];
    expect(placesOpened(overworld, rooms, [...rooms, "forest-boss"])).toEqual([overworld[1], overworld[2], overworld[3]]);
    expect(placesOpened(overworld, [...rooms, "forest-boss"], [...rooms, "forest-boss"])).toEqual([]);
    expect(placesOpened(overworld, [], ["forest-1"])).toEqual([]);
  });
});
