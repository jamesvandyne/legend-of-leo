import { describe, expect, it } from "vitest";
import { kanjiStars, markFound, markReading, masteredCount, weakest } from "../../src/world/kanjiBook";

const READINGS = ["か", "ひ"];

describe("kanji stars", () => {
  it("gives a star for finding, one for knowing, and the third on a later day", () => {
    let book = markFound({}, "火");
    expect(kanjiStars(book, "火", READINGS)).toBe(1);
    book = markReading(book, "火", "か", "2026-12-08");
    expect(kanjiStars(book, "火", READINGS)).toBe(2);
    // The same day lights nothing.
    expect(markReading(book, "火", "ひ", "2026-12-08")).toBe(book);
    book = markReading(book, "火", "か", "2026-12-09");
    expect(kanjiStars(book, "火", READINGS)).toBe(2);
    book = markReading(book, "火", "ひ", "2026-12-10");
    expect(kanjiStars(book, "火", READINGS)).toBe(3);
  });

  it("counts only mastered kanji", () => {
    const book = {
      火: { knownOn: "2026-12-08", lit: READINGS },
      水: { knownOn: "2026-12-08", lit: ["か"] },
      木: { knownOn: null, lit: [] },
    };
    expect(masteredCount(book, () => READINGS)).toBe(1);
    expect(masteredCount({}, () => READINGS)).toBe(0);
  });

  it("practises what can still earn a star today first", () => {
    let book = markReading({}, "a", "x", "2026-12-08"); // known today
    book = markFound(book, "b");
    expect(weakest(book, ["a", "b", "c"], () => ["x"], "2026-12-08", 3, () => 0)).toEqual(["c", "b", "a"]);
  });
});
