import { describe, expect, it } from "vitest";
import { endChoices, nextRoute, type Route } from "../../src/app/flow";
import type { Region } from "../../src/world";

const region: Region = {
  id: "test",
  rooms: [
    { id: "a", subject: "kanji" },
    { id: "b", subject: "math" },
  ],
  boss: { id: "boss", ready: true, waves: ["kanji"] },
};
const roomA: Route = { kind: "map", region, roomId: "a" };
const roomB: Route = { kind: "map", region, roomId: "b" };
const boss: Route = { kind: "boss", region };
const free: Route = { kind: "free" };
const final: Route = { kind: "final" };

describe("nextRoute", () => {
  it("goes from a room to the room after it", () => {
    expect(nextRoute(roomA)).toEqual(roomB);
  });

  it("goes from the last room to the boss", () => {
    expect(nextRoute(roomB)).toEqual(boss);
  });

  it("goes from the boss to the world map", () => {
    expect(nextRoute(boss)).toBe("world");
  });

  it("goes from the Ink King to the world map", () => {
    expect(nextRoute(final)).toBe("world");
  });

  it("stays in free play", () => {
    expect(nextRoute(free)).toEqual(free);
  });
});

describe("endChoices", () => {
  it("offers the next room first after a win, then the map and playing again", () => {
    expect(endChoices(roomA, true)).toEqual(["next", "map", "again"]);
    expect(endChoices(boss, true)).toEqual(["next", "map", "again"]);
  });

  it("offers trying again first after a loss, then the map", () => {
    expect(endChoices(roomA, false)).toEqual(["again", "map"]);
    expect(endChoices(boss, false)).toEqual(["again", "map"]);
  });

  it("leads back to the world, not a map, from free play", () => {
    expect(endChoices(free, true)).toEqual(["next", "world"]);
    expect(endChoices(free, false)).toEqual(["again", "world"]);
  });

  it("leads back to the world from the final area, which Next already does after a win", () => {
    expect(endChoices(final, true)).toEqual(["next", "again"]);
    expect(endChoices(final, false)).toEqual(["again", "world"]);
  });
});
