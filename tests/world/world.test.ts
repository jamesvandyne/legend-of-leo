import { describe, expect, it } from "vitest";
import { bossStatus, bossWave, forest, roomStatuses, type Region } from "../../src/world";

const region: Region = {
  id: "test",
  rooms: [
    { id: "a", subject: "kanji" },
    { id: "b", subject: "math" },
    { id: "c", subject: "kanji" },
  ],
  boss: { id: "boss", ready: false, waves: ["kanji", "math"] },
};

describe("world map", () => {
  it("opens only the first room at the start", () => {
    expect(roomStatuses(region, [])).toEqual(["open", "locked", "locked"]);
    expect(bossStatus(region, [])).toBe("locked");
  });

  it("opens the next room when one is cleared", () => {
    expect(roomStatuses(region, ["a"])).toEqual(["cleared", "open", "locked"]);
    expect(roomStatuses(region, ["a", "b"])).toEqual(["cleared", "cleared", "open"]);
  });

  it("shows the boss as coming soon after every room until it is built", () => {
    expect(bossStatus(region, ["a", "b", "c"])).toBe("comingSoon");
    const ready = { ...region, boss: { ...region.boss, ready: true } };
    expect(bossStatus(ready, ["a", "b", "c"])).toBe("open");
    expect(bossStatus(ready, ["a", "b", "c", "boss"])).toBe("cleared");
  });

  it("cycles through the boss's waves", () => {
    expect([0, 1, 2, 3].map((w) => bossWave(region, w))).toEqual(["kanji", "math", "kanji", "math"]);
  });

  it("has a forest boss that is ready to fight", () => {
    expect(forest.boss.ready).toBe(true);
  });

  it("has a forest of kanji, math and kanji rooms", () => {
    expect(forest.rooms.map((r) => r.subject)).toEqual(["kanji", "math", "kanji"]);
    expect(new Set(forest.rooms.map((r) => r.id)).size).toBe(3);
  });
});
