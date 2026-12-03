import { describe, expect, it } from "vitest";
import { bossStatus, forest, roomStatuses, type Region } from "../../src/world";

const region: Region = {
  id: "test",
  rooms: [
    { id: "a", subject: "kanji" },
    { id: "b", subject: "math" },
    { id: "c", subject: "kanji" },
  ],
  boss: { id: "boss", ready: false },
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
    expect(bossStatus({ ...region, boss: { id: "boss", ready: true } }, ["a", "b", "c"])).toBe("open");
  });

  it("has a forest of kanji, math and kanji rooms", () => {
    expect(forest.rooms.map((r) => r.subject)).toEqual(["kanji", "math", "kanji"]);
    expect(new Set(forest.rooms.map((r) => r.id)).size).toBe(3);
  });
});
