import { describe, expect, it } from "vitest";
import {
  CORNERS,
  SIZE,
  distance,
  farthestCorner,
  neighbor,
  neighbors,
  stepToward,
} from "../../src/game/board";

describe("board", () => {
  it("is a 6 by 5 grid with four corners", () => {
    expect(SIZE).toBe(30);
    expect(CORNERS).toEqual([0, 5, 24, 29]);
  });

  it("measures distance in grid steps", () => {
    expect(distance(0, 29)).toBe(9);
    expect(distance(7, 7)).toBe(0);
    expect(distance(5, 6)).toBe(6); // end of row 0 to start of row 1
  });

  it("finds neighbors without wrapping around edges", () => {
    expect(neighbors(0)).toEqual([6, 1]);
    expect(neighbors(5)).toEqual([11, 4]);
    expect(neighbors(6)).toEqual([0, 12, 7]);
    expect(neighbors(14)).toEqual([8, 20, 13, 15]);
    expect(neighbor(29, "down")).toBeNull();
    expect(neighbor(29, "right")).toBeNull();
    expect(neighbor(29, "up")).toBe(23);
  });

  it("steps toward a target, preferring vertical moves on ties", () => {
    expect(stepToward(0, 29)).toBe(6);
    expect(stepToward(0, 3)).toBe(1);
    expect(stepToward(14, 14 - 6)).toBe(8);
  });

  it("finds the corner farthest away", () => {
    expect(farthestCorner(0)).toBe(29);
    expect(farthestCorner(29)).toBe(0);
    expect(farthestCorner(5)).toBe(24);
    expect(farthestCorner(15)).toBe(0); // 0 and 24 tie; the first corner wins
  });
});
