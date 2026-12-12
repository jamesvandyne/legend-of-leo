import { describe, expect, it } from "vitest";
import { coinsLeft, LOOKS, owns, parseGear, STARTING_GEAR, trade, usePiece } from "../../src/world/gear";
import { freshProgress, loadProgress } from "../../src/world/progress";

const ninjaHat = { kind: "hat", look: "ninja" } as const; // 4 coins
const acornSword = { kind: "sword", look: "acorn" } as const; // 2 coins

describe("gear", () => {
  it("trades coins for one piece at a time, without putting it on", () => {
    const gear = trade(STARTING_GEAR, ninjaHat, 5);
    expect(owns(gear, ninjaHat)).toBe(true);
    expect(owns(gear, { kind: "clothes", look: "ninja" })).toBe(false);
    expect(gear.using.hat).toBe("plain");
    expect(coinsLeft(gear, 5)).toBe(1);
  });

  it("refuses a piece that costs too much or is already his", () => {
    expect(trade(STARTING_GEAR, ninjaHat, 3)).toBe(STARTING_GEAR);
    const gear = trade(STARTING_GEAR, ninjaHat, 5);
    expect(trade(gear, acornSword, 5)).toBe(gear);
    expect(trade(gear, ninjaHat, 50)).toBe(gear);
  });

  it("uses any mix of owned pieces, and the plain ones always", () => {
    expect(usePiece(STARTING_GEAR, ninjaHat)).toBe(STARTING_GEAR);
    let gear = trade(trade(STARTING_GEAR, ninjaHat, 6), acornSword, 6);
    gear = usePiece(usePiece(gear, ninjaHat), acornSword);
    expect(gear.using).toEqual({ hat: "ninja", clothes: "plain", sword: "acorn", shield: "plain" });
    expect(usePiece(gear, { kind: "hat", look: "plain" }).using.hat).toBe("plain");
  });

  it("lets grade 1's 80 kanji buy exactly the first five looks", () => {
    expect(LOOKS.slice(1, 6).reduce((sum, l) => sum + 4 * l.price, 0)).toBe(80);
  });

  it("never has fewer than no coins", () => {
    expect(coinsLeft(trade(STARTING_GEAR, ninjaHat, 4), 0)).toBe(0);
  });

  it("drops saved looks the game doesn't have, or that aren't owned", () => {
    const saved = {
      owned: { hat: ["ninja", "robot"], clothes: [], sword: [], shield: [] },
      using: { hat: "robot", clothes: "lion", sword: "plain", shield: "plain" },
    };
    expect(parseGear(saved)).toEqual({ ...STARTING_GEAR, owned: { ...STARTING_GEAR.owned, hat: ["ninja"] } });
    expect(parseGear({ owned: [] })).toBeNull();
  });

  it("starts a version 5 save with the plain gear, keeping the rest", () => {
    const { gear: _, ...rest } = freshProgress([1]);
    const raw = JSON.stringify({ ...rest, version: 5, cleared: ["a"] });
    const loaded = loadProgress({ getItem: () => raw, setItem: () => {} }, [1]);
    expect(loaded).toEqual({ ...freshProgress([1]), cleared: ["a"] });
  });
});
