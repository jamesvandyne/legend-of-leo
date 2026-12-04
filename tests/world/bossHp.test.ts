import { describe, expect, it } from "vitest";
import { bossHpFor, forest, ice, regions, sea, volcano } from "../../src/world";

describe("boss hits", () => {
  it("makes the first boss take 4 hits", () => {
    expect(bossHpFor(regions, [], forest)).toBe(4);
    expect(bossHpFor(regions, ["forest-1", "forest-2", "forest-3"], forest)).toBe(4);
  });

  it("adds one hit for each other boss beaten, whatever the order", () => {
    expect(bossHpFor(regions, ["forest-boss"], sea)).toBe(5);
    expect(bossHpFor(regions, ["forest-boss", "sea-boss"], volcano)).toBe(6);
    expect(bossHpFor(regions, ["forest-boss", "ice-boss"], volcano)).toBe(6);
    expect(bossHpFor(regions, ["forest-boss", "sea-boss", "volcano-boss"], ice)).toBe(7);
  });

  it("does not count the boss being fought", () => {
    expect(bossHpFor(regions, ["forest-boss"], forest)).toBe(4);
    expect(bossHpFor(regions, ["forest-boss", "sea-boss", "volcano-boss", "ice-boss"], ice)).toBe(7);
  });
});
