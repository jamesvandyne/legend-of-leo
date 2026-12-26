import { describe, expect, it } from "vitest";
import { fits, isOpen, reachableFrom, squareAt } from "../../src/world3d/rules/map";
import { forestMap } from "../../src/world3d/rules/places/forest";
import { LEO_RADIUS } from "../../src/world3d/rules/walk";

const map = forestMap();
const squares = map.ground.map((_, i) => i);

describe("forestMap", () => {
  it("is the same every time", () => {
    expect(forestMap()).toEqual(map);
  });

  it("gives Leo room where he starts", () => {
    expect(fits(map, map.start.x, map.start.z, LEO_RADIUS)).toBe(true);
    expect(map.ground[squareAt(map, map.start.x, map.start.z)]).toBe("path");
  });

  it("lets him reach every open square", () => {
    const reachable = reachableFrom(map, map.start);
    expect(squares.filter((i) => isOpen(map, i) && !reachable.has(i))).toEqual([]);
    expect(reachable.size).toBeGreaterThan(1000);
  });

  it("has trees, bushes, rocks, flowers and water", () => {
    expect(new Set(map.things)).toEqual(new Set(["tree", "bush", "rock", "flowers", null]));
    expect(new Set(map.ground)).toEqual(new Set(["grass", "path", "water"]));
  });

  it("is closed all the way round", () => {
    for (const i of squares) {
      const x = i % map.width;
      const z = Math.floor(i / map.width);
      if (x === 0 || z === 0 || x === map.width - 1 || z === map.depth - 1) expect(isOpen(map, i)).toBe(false);
    }
  });

  it("puts nothing in the water", () => {
    for (const i of squares) if (map.ground[i] === "water") expect(map.things[i]).toBeNull();
  });
});

describe("squareAt", () => {
  it("is -1 off the map on every side", () => {
    expect(squareAt(map, -0.1, 5)).toBe(-1);
    expect(squareAt(map, 5, -0.1)).toBe(-1);
    expect(squareAt(map, map.width, 5)).toBe(-1);
    expect(squareAt(map, 5, map.depth)).toBe(-1);
  });
});
