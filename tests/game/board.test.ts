import { describe, expect, it } from "vitest";
import {
  corners,
  distance,
  farthestCorner,
  neighbor,
  neighbors,
  sizeOf,
  startSquares,
  stepAround,
  stepToward,
  type Board,
} from "../../src/game/board";

const b: Board = { cols: 6, rows: 5 };
const small: Board = { cols: 5, rows: 4 };

describe("board", () => {
  it("is a 6 by 5 grid with four corners", () => {
    expect(sizeOf(b)).toBe(30);
    expect(corners(b)).toEqual([0, 5, 24, 29]);
    expect(startSquares(b)).toEqual({ player: 0, monster: 29 });
  });

  it("measures distance in grid steps", () => {
    expect(distance(b, 0, 29)).toBe(9);
    expect(distance(b, 7, 7)).toBe(0);
    expect(distance(b, 5, 6)).toBe(6); // end of row 0 to start of row 1
  });

  it("finds neighbors without wrapping around edges", () => {
    expect(neighbors(b, 0)).toEqual([6, 1]);
    expect(neighbors(b, 5)).toEqual([11, 4]);
    expect(neighbors(b, 6)).toEqual([0, 12, 7]);
    expect(neighbors(b, 14)).toEqual([8, 20, 13, 15]);
    expect(neighbor(b, 29, "down")).toBeNull();
    expect(neighbor(b, 29, "right")).toBeNull();
    expect(neighbor(b, 29, "up")).toBe(23);
  });

  it("steps toward a target, preferring vertical moves on ties", () => {
    expect(stepToward(b, 0, 29)).toBe(6);
    expect(stepToward(b, 0, 3)).toBe(1);
    expect(stepToward(b, 14, 14 - 6)).toBe(8);
  });

  it("finds the corner farthest away", () => {
    expect(farthestCorner(b, 0)).toBe(29);
    expect(farthestCorner(b, 29)).toBe(0);
    expect(farthestCorner(b, 5)).toBe(24);
    expect(farthestCorner(b, 15)).toBe(0); // 0 and 24 tie; the first corner wins
  });
});

describe("a 5 by 4 board", () => {
  it("has 20 squares, its own corners and start squares", () => {
    expect(sizeOf(small)).toBe(20);
    expect(corners(small)).toEqual([0, 4, 15, 19]);
    expect(startSquares(small)).toEqual({ player: 0, monster: 19 });
  });

  it("measures distance across its own rows", () => {
    expect(distance(small, 0, 19)).toBe(7);
    expect(distance(small, 4, 5)).toBe(5); // end of row 0 to start of row 1
  });

  it("stops at its own edges", () => {
    expect(neighbors(small, 0)).toEqual([5, 1]);
    expect(neighbors(small, 4)).toEqual([9, 3]);
    expect(neighbors(small, 7)).toEqual([2, 12, 6, 8]);
    expect(neighbor(small, 4, "right")).toBeNull();
    expect(neighbor(small, 17, "down")).toBeNull();
    expect(neighbor(small, 19, "up")).toBe(14);
  });

  it("steps toward a target and finds the farthest corner", () => {
    expect(stepToward(small, 0, 19)).toBe(5);
    expect(farthestCorner(small, 0)).toBe(19);
    expect(farthestCorner(small, 4)).toBe(15);
    expect(farthestCorner(small, 19)).toBe(0);
  });
});

describe("stepping around the monster", () => {
  it("steps straight when the monster is out of the way", () => {
    expect(stepAround(b, 0, 14, 29)).toBe(stepToward(b, 0, 14));
  });

  it("never steps onto the monster on the way", () => {
    expect(stepAround(b, 0, 12, 6)).toBe(1);
  });

  it("gives the monster room when a short detour does it", () => {
    // Along the middle row of a 6 by 5 board, with the monster just below it.
    expect(stepAround(b, 13, 16, 20)).toBe(7);
  });

  it("is null when the only step left is onto the monster", () => {
    expect(stepAround(b, 0, 1, 1)).toBeNull();
  });
});
