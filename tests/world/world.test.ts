import { describe, expect, it } from "vitest";
import {
  allReachable,
  bossConfig,
  burningTwist,
  deepWaterTwist,
  defaultConfig,
  startSquares,
} from "../../src/game";

const rng = () => 0.5;
import {
  bossStatus,
  bossWave,
  canEnter,
  forest,
  ice,
  mapNews,
  regions,
  roomStatuses,
  withTwist,
  sea,
  volcano,
  type Region,
} from "../../src/world";

const region: Region = {
  id: "test",
  rooms: [
    { id: "a", subject: "kanji" },
    { id: "b", subject: "math" },
    { id: "c", subject: "kanji" },
  ],
  boss: { id: "boss", ready: false, waves: ["kanji", "math"] },
};

/** A second region, to check that rules use whichever region is played. */
const second: Region = {
  id: "second",
  rooms: [
    { id: "x", subject: "math" },
    { id: "y", subject: "kanji" },
  ],
  boss: { id: "second-boss", ready: true, waves: ["math"] },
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

  it("lets the player enter only open or cleared rooms", () => {
    expect(canEnter(region, [], "a")).toBe(true);
    expect(canEnter(region, [], "b")).toBe(false);
    expect(canEnter(region, ["a"], "b")).toBe(true);
    expect(canEnter(region, ["a", "b"], "a")).toBe(true);
    expect(canEnter(region, [], "nowhere")).toBe(false);
  });

  it("keeps the forest boss shut until all 3 rooms are cleared", () => {
    expect(canEnter(forest, [], forest.boss.id)).toBe(false);
    expect(canEnter(forest, ["forest-1", "forest-2"], forest.boss.id)).toBe(false);
    expect(canEnter(forest, ["forest-1", "forest-2", "forest-3"], forest.boss.id)).toBe(true);
    expect(canEnter(forest, ["forest-1", "forest-2", "forest-3", "forest-boss"], forest.boss.id)).toBe(true);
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

  it("has a volcano of kanji, math and kanji rooms that open in order", () => {
    expect(volcano.rooms.map((r) => r.subject)).toEqual(["kanji", "math", "kanji"]);
    expect(roomStatuses(volcano, [])).toEqual(["open", "locked", "locked"]);
    expect(roomStatuses(volcano, ["volcano-1"])).toEqual(["cleared", "open", "locked"]);
    expect(canEnter(volcano, ["volcano-1", "volcano-2"], "volcano-1")).toBe(true);
  });

  it("opens the volcano boss after its 3 rooms, with kanji and math waves in turn", () => {
    const rooms = ["volcano-1", "volcano-2", "volcano-3"];
    expect(bossStatus(volcano, rooms.slice(0, 2))).toBe("locked");
    expect(bossStatus(volcano, rooms)).toBe("open");
    expect(bossStatus(volcano, [...rooms, "volcano-boss"])).toBe("cleared");
    expect([0, 1, 2, 3].map((w) => bossWave(volcano, w))).toEqual(["kanji", "math", "kanji", "math"]);
  });

  it("has a sea of kanji, math and kanji rooms, then a boss with kanji and math waves", () => {
    expect(sea.rooms.map((r) => r.subject)).toEqual(["kanji", "math", "kanji"]);
    expect(roomStatuses(sea, ["sea-1"])).toEqual(["cleared", "open", "locked"]);
    expect(bossStatus(sea, ["sea-1", "sea-2"])).toBe("locked");
    expect(bossStatus(sea, ["sea-1", "sea-2", "sea-3"])).toBe("open");
    expect([0, 1, 2].map((w) => bossWave(sea, w))).toEqual(["kanji", "math", "kanji"]);
  });

  it("has an ice mountain of kanji, math and kanji rooms, then a boss with kanji and math waves", () => {
    expect(ice.rooms.map((r) => r.subject)).toEqual(["kanji", "math", "kanji"]);
    expect(roomStatuses(ice, ["ice-1"])).toEqual(["cleared", "open", "locked"]);
    expect(bossStatus(ice, ["ice-1", "ice-2"])).toBe("locked");
    expect(bossStatus(ice, ["ice-1", "ice-2", "ice-3"])).toBe("open");
    expect([0, 1, 2].map((w) => bossWave(ice, w))).toEqual(["kanji", "math", "kanji"]);
  });

  it("gives the volcano's rooms and boss burning answers, and nothing else", () => {
    expect(withTwist(defaultConfig, volcano, rng).burn).toEqual(burningTwist);
    expect(withTwist(bossConfig, volcano, rng)).toEqual({ ...bossConfig, burn: burningTwist, water: null, ice: null });
    expect(withTwist(defaultConfig, forest, rng).burn).toBeNull();
    expect(withTwist(defaultConfig, null, rng).burn).toBeNull(); // free play
  });

  it("gives the sea's rooms and boss deep water away from the starting squares, and nothing else", () => {
    for (const config of [defaultConfig, bossConfig]) {
      const water = withTwist(config, sea, Math.random).water!;
      const { player, monster } = startSquares(config.board);
      expect(water.wadeMs).toBe(deepWaterTwist.wadeMs);
      expect(new Set(water.cells).size).toBe(config.twistSquares.deepWater);
      expect(water.cells).not.toContain(player);
      expect(water.cells).not.toContain(monster);
    }
    expect(withTwist(defaultConfig, sea, rng).burn).toBeNull();
    for (const region of [forest, volcano, null]) expect(withTwist(defaultConfig, region, rng).water).toBeNull();
  });

  it("gives the ice mountain's rooms and boss ice that cuts no square off, and nothing else", () => {
    for (const config of [defaultConfig, bossConfig]) {
      const cells = withTwist(config, ice, Math.random).ice!;
      const { player, monster } = startSquares(config.board);
      expect(new Set(cells).size).toBe(config.twistSquares.ice);
      expect(cells).not.toContain(player);
      expect(cells).not.toContain(monster);
      expect(allReachable(config.board, cells, player)).toBe(true);
    }
    const other = withTwist(defaultConfig, ice, rng);
    expect([other.burn, other.water]).toEqual([null, null]);
    for (const region of [forest, volcano, sea, null]) expect(withTwist(defaultConfig, region, rng).ice).toBeNull();
  });

  it("gives every room and boss in the world its own id", () => {
    const ids = regions.flatMap((r) => [...r.rooms.map((room) => room.id), r.boss.id]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(regions).toContain(forest);
    expect(regions).toContain(volcano);
    expect(regions).toContain(sea);
    expect(regions).toContain(ice);
  });

  it("announces what a newly cleared room opened on the map", () => {
    expect(mapNews(region, ["a"])).toBe("newRoomOpen");
    expect(mapNews(region, ["a", "b", "c"])).toBe("bossComingSoon");
    expect(mapNews(second, ["a", "b", "c", "x"])).toBe("newRoomOpen");
    expect(mapNews(second, ["x", "y"])).toBe("bossWaiting");
  });
});
