import { describe, expect, it } from "vitest";
import {
  allGolden,
  bake,
  bakeryGrade,
  currentWord,
  isFinished,
  newBakeryRound,
  nextOrder,
  ORDERS,
  placeBun,
  takeBack,
  type BakeryRound,
} from "../../src/app/bakeryRound";
import { wordsByGrade, type Word } from "../../src/content/words";
import type { WordResults } from "../../src/world/progress";

const rng = Math.random;
const words = wordsByGrade[1];

/** Put the buns for `buns` in the oven, in order. */
const put = (round: BakeryRound, buns: string) => [...buns].reduce(placeBun, round);
/** A tray bun that isn't one of the word's. */
const other = (round: BakeryRound) => round.tray.find((k) => !currentWord(round).word.includes(k))!;

describe("a bakery round", () => {
  it("asks for five different words from one grade", () => {
    const round = newBakeryRound(1, {}, rng);
    expect(round.orders).toHaveLength(ORDERS);
    expect(new Set(round.orders.map((w) => w.word)).size).toBe(ORDERS);
    expect(round.orders.every((w) => words.includes(w))).toBe(true);
    expect(round.tray).toContain(round.orders[0].word[0]);
  });

  it("asks for words not baked yet first, then plain loaves, then golden ones", () => {
    const results: WordResults = Object.fromEntries(words.map((w, i) => [w.word, i < 3 ? "baked" : "golden"]));
    const fresh = words.slice(-2).map((w) => w.word);
    for (const w of fresh) delete (results as Record<string, string>)[w];
    const round = newBakeryRound(1, results, rng);
    const asked = round.orders.map((w) => w.word);
    expect(asked.slice(0, 2).sort()).toEqual([...fresh].sort());
    expect(asked.slice(2).sort()).toEqual(words.slice(0, 3).map((w) => w.word).sort());
  });

  it("fills the first empty place in the oven, and a tapped place gives its bun back", () => {
    let round = newBakeryRound(1, {}, rng);
    const [a, b] = round.tray;
    round = placeBun(round, a);
    expect(round.placed).toEqual([a, null]);
    round = placeBun(round, a);
    expect(round.placed).toEqual([a, null]);
    round = takeBack(round, 0);
    expect(round.placed).toEqual([null, null]);
    round = placeBun(placeBun(round, a), b);
    expect(round.placed).toEqual([a, b]);
    expect(placeBun(round, round.tray[2])).toBe(round);
  });

  it("bakes the word when both places hold the right buns in order", () => {
    let round = newBakeryRound(1, {}, rng);
    round = put(round, currentWord(round).word);
    const baked = bake(round);
    expect(baked.result).toEqual({ kind: "right" });
    expect(baked.round.baked).toBe(true);
    expect(baked.round.results).toEqual(["golden"]);
  });

  it("gives the buns back after a miss, and places the first bun for him after two", () => {
    let round = newBakeryRound(1, {}, rng);
    const w = currentWord(round);
    let baked = bake(put(round, w.word[0] + other(round)));
    expect(baked.result.kind).not.toBe("right");
    expect(baked.round.placed).toEqual([null, null]);
    baked = bake(put(baked.round, other(baked.round) + w.word[1]));
    round = baked.round;
    expect(round.helped).toBe(true);
    expect(round.placed).toEqual([w.word[0], null]);
    // The bun placed for him stays.
    expect(takeBack(round, 0)).toBe(round);
    baked = bake(placeBun(round, w.word[1]));
    expect(baked.result).toEqual({ kind: "right" });
    expect(baked.round.results).toEqual(["baked"]);
  });

  it("does nothing more once the word is baked, and moves on to the next order", () => {
    let round = newBakeryRound(1, {}, rng);
    round = bake(put(round, currentWord(round).word)).round;
    expect(placeBun(round, round.tray[0])).toBe(round);
    const next = nextOrder(round, rng);
    expect(currentWord(next)).toBe(round.orders[1]);
    expect(next.placed).toEqual([null, null]);
    expect(next.misses).toBe(0);
    expect(next.tray).toContain(currentWord(next).word[1]);
  });

  it("finishes after the last order", () => {
    let round = newBakeryRound(1, {}, rng);
    for (let i = 0; i < ORDERS; i++) {
      expect(isFinished(round)).toBe(false);
      round = bake(put(round, currentWord(round).word)).round;
      if (i < ORDERS - 1) round = nextOrder(round, rng);
    }
    expect(isFinished(round)).toBe(true);
    expect(nextOrder(round, rng)).toBe(round);
  });
});

describe("the bakery's grade", () => {
  it("is the lowest selected grade, or the nearest lower one with words", () => {
    expect(bakeryGrade([2, 1], [1, 2])).toBe(1);
    expect(bakeryGrade([3, 5], [1, 2])).toBe(2);
    expect(bakeryGrade([1], [2])).toBe(2);
  });
});

describe("a golden grade", () => {
  it("has every word golden", () => {
    const all = (r: string) => Object.fromEntries(words.map((w: Word) => [w.word, r])) as WordResults;
    expect(allGolden(words, all("golden"))).toBe(true);
    expect(allGolden(words, { ...all("golden"), [words[0].word]: "baked" })).toBe(false);
    expect(allGolden([], {})).toBe(false);
  });
});
