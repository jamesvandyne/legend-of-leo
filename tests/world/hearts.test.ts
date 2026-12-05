import { describe, expect, it } from "vitest";
import { finalBoss, forest, heartGained, heartsFor, regions, type Region } from "../../src/world";

const regionWithBoss = (id: string): Region => ({
  id,
  rooms: [{ id: `${id}-1`, subject: "kanji" }],
  boss: { id: `${id}-boss`, ready: true, waves: ["kanji"] },
});

describe("heart containers", () => {
  it("starts with 3 hearts", () => {
    expect(heartsFor([forest], [])).toBe(3);
    expect(heartsFor([forest], ["forest-1", "forest-2", "forest-3"])).toBe(3);
  });

  it("gives a saved game that beat the forest boss 4 hearts", () => {
    expect(heartsFor([forest], ["forest-1", "forest-2", "forest-3", "forest-boss"])).toBe(4);
  });

  it("adds nothing for beating the Ink King", () => {
    const every = ["forest-boss", "volcano-boss", "sea-boss", "ice-boss"];
    expect(heartGained(regions, every, [...every, finalBoss.id])).toBeNull();
    expect(heartsFor(regions, [...every, finalBoss.id])).toBe(7);
  });

  it("adds nothing for the same boss twice", () => {
    expect(heartsFor([forest], ["forest-boss", "forest-boss"])).toBe(4);
  });

  it("adds one for each region's boss, up to 7", () => {
    const world = ["a", "b", "c", "d", "e"].map(regionWithBoss);
    expect(heartsFor(world, ["a-boss", "c-boss"])).toBe(5);
    expect(heartsFor(world, ["a-boss", "b-boss", "c-boss", "d-boss"])).toBe(7);
    expect(heartsFor(world, ["a-boss", "b-boss", "c-boss", "d-boss", "e-boss"])).toBe(7);
  });

  it("tells when a clear added a heart, and how many there are now", () => {
    const rooms = ["forest-1", "forest-2", "forest-3"];
    expect(heartGained([forest], rooms, [...rooms, "forest-boss"])).toBe(4);
    expect(heartGained([forest], [], ["forest-1"])).toBeNull();
    const world = ["a", "b", "c", "d", "e"].map(regionWithBoss);
    const four = ["a-boss", "b-boss", "c-boss", "d-boss"];
    expect(heartGained(world, four, [...four, "e-boss"])).toBeNull();
  });
});
