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
  regionStars,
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

  it("keeps the forest boss shut until all 5 rooms are cleared", () => {
    const rooms = forest.rooms.map((r) => r.id);
    expect(canEnter(forest, [], forest.boss.id)).toBe(false);
    expect(canEnter(forest, rooms.slice(0, 4), forest.boss.id)).toBe(false);
    expect(canEnter(forest, rooms, forest.boss.id)).toBe(true);
    expect(canEnter(forest, [...rooms, "forest-boss"], forest.boss.id)).toBe(true);
  });

  it("cycles through the boss's waves", () => {
    expect([0, 1, 2, 3].map((w) => bossWave(region.boss, w))).toEqual(["kanji", "math", "kanji", "math"]);
  });

  it("has a forest boss that is ready to fight", () => {
    expect(forest.boss.ready).toBe(true);
  });

  for (const r of [forest, volcano, sea, ice]) {
    it(`has 5 rooms in ${r.id} (kanji, math, kanji, math, kanji) that open in order, then a boss`, () => {
      const ids = r.rooms.map((room) => room.id);
      expect(r.rooms.map((room) => room.subject)).toEqual(["kanji", "math", "kanji", "math", "kanji"]);
      expect(ids).toEqual([1, 2, 3, 4, 5].map((n) => `${r.id}-${n}`));
      expect(roomStatuses(r, ids.slice(0, 1))).toEqual(["cleared", "open", "locked", "locked", "locked"]);
      expect(bossStatus(r, ids.slice(0, 4))).toBe("locked");
      expect(bossStatus(r, ids)).toBe("open");
      expect(bossStatus(r, [...ids, r.boss.id])).toBe("cleared");
      expect([0, 1, 2, 3].map((w) => bossWave(r.boss, w))).toEqual(["kanji", "math", "kanji", "math"]);
    });
  }

  it("keeps a boss beaten before the region had 5 rooms, and opens the new rooms in order", () => {
    const oldSave = ["forest-1", "forest-2", "forest-3", "forest-boss"];
    expect(bossStatus(forest, oldSave)).toBe("cleared");
    expect(canEnter(forest, oldSave, forest.boss.id)).toBe(true);
    expect(roomStatuses(forest, oldSave)).toEqual(["cleared", "cleared", "cleared", "open", "locked"]);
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

  it("says every room is cleared, not that a room opened, when the last room is cleared after the boss", () => {
    expect(mapNews(second, ["x", "second-boss"])).toBe("newRoomOpen");
    expect(mapNews(second, ["x", "second-boss", "y"])).toBe("allRoomsCleared");
  });

  it("adds up a region's stars out of 3 for each room and the boss", () => {
    expect(regionStars(region, {})).toEqual({ earned: 0, total: 12 });
    const records = { a: { stars: 3, best: 20 }, c: { stars: 1, best: 50 }, boss: { stars: 2, best: 90 }, x: { stars: 3, best: 9 } };
    expect(regionStars(region, records)).toEqual({ earned: 6, total: 12 });
  });
});
