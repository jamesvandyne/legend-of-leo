import { describe, expect, it } from "vitest";
import { kanjiByGrade } from "../../src/content/kanji";
import {
  bakeResult,
  makeTray,
  readableAs,
  TRAY_SIZE,
  wordGrades,
  wordProblems,
  wordReading,
  wordsByGrade,
  type Word,
} from "../../src/content/words";

/** A repeatable stand-in for Math.random. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return s / 2 ** 31;
  };
}

const word = (w: string) =>
  Object.values(wordsByGrade)
    .flat()
    .find((x) => x.word === w)!;

describe("the bakery's words", () => {
  it("has words for grade 1", () => {
    expect(wordGrades).toContain(1);
    expect(wordsByGrade[1].length).toBeGreaterThanOrEqual(5);
  });

  it.each(Object.entries(wordsByGrade).flatMap(([g, ws]) => ws.map((w) => [w.word, Number(g), w] as const)))(
    "%s follows the rules for grade %i",
    (_, grade, w) => {
      expect(wordProblems(w, grade)).toEqual([]);
    },
  );

  it("lists each word once", () => {
    const all = Object.values(wordsByGrade).flat().map((w) => w.word);
    expect(new Set(all).size).toBe(all.length);
  });

  it("reads a word as its parts joined", () => {
    expect(wordReading(word("花火"))).toBe("はなび");
  });
});

describe("word problems", () => {
  const ok: Word = { word: "花火", reading: ["はな", "び"], en: "fireworks" };

  it("finds none in a good word", () => {
    expect(wordProblems(ok, 1)).toEqual([]);
  });

  it("wants two different kanji and no kana", () => {
    expect(wordProblems({ ...ok, word: "花び" }, 1)).not.toEqual([]);
    expect(wordProblems({ ...ok, word: "林林" }, 1)).not.toEqual([]);
    expect(wordProblems({ ...ok, word: "花火山" }, 1)).not.toEqual([]);
  });

  it("puts a word in the higher grade of its kanji", () => {
    // 海 is grade 2.
    expect(wordProblems({ word: "火海", reading: ["ひ", "うみ"], en: "" }, 1)).not.toEqual([]);
    expect(wordProblems(ok, 2)).not.toEqual([]);
  });

  it("wants each part to be a taught reading, with the allowed sound changes", () => {
    // ほ is a later reading of 火.
    expect(wordProblems({ ...ok, word: "火花", reading: ["ほ", "ばな"] }, 1)).not.toEqual([]);
    // Voicing only at the start of the second part, small っ only at the end of the first.
    expect(wordProblems({ ...ok, reading: ["ばな", "ひ"] }, 1)).not.toEqual([]);
    expect(wordProblems({ word: "学校", reading: ["がっ", "こう"], en: "" }, 1)).toEqual([]);
    expect(wordProblems({ word: "学校", reading: ["がく", "っこう"], en: "" }, 1)).not.toEqual([]);
    // A kun stem without its okurigana is fine: 見 as み.
    expect(wordProblems({ word: "花見", reading: ["はな", "み"], en: "" }, 1)).toEqual([]);
  });
});

describe("reading two buns as a word", () => {
  it("uses every reading, later ones too, with the sound changes", () => {
    expect(readableAs("花", "火", "はなび")).toBe(true);
    expect(readableAs("火", "花", "ほばな")).toBe(true);
    expect(readableAs("子", "石", "こいし")).toBe(true);
    expect(readableAs("火", "花", "はなび")).toBe(false);
  });
});

describe("the tray", () => {
  const all = Object.entries(wordsByGrade).flatMap(([g, ws]) => ws.map((w) => [w, Number(g)] as const));

  it.each(all.map(([w, g]) => [w.word, w, g] as const))("for %s has only one right answer", (_, w, grade) => {
    const rng = seeded(w.word.charCodeAt(0));
    for (let i = 0; i < 40; i++) {
      const tray = makeTray(w, grade, rng);
      expect(tray).toHaveLength(TRAY_SIZE);
      expect(new Set(tray).size).toBe(TRAY_SIZE);
      expect(tray).toContain(w.word[0]);
      expect(tray).toContain(w.word[1]);
      for (const a of tray)
        for (const b of tray) {
          if (a === b || (a === w.word[0] && b === w.word[1])) continue;
          expect(readableAs(a, b, wordReading(w)), `${a}${b} as ${wordReading(w)}`).toBe(false);
        }
    }
  });

  it("takes the other buns from the word's grade", () => {
    const tray = makeTray(word("花火"), 1, seeded(3));
    expect(tray.every((k) => k in kanjiByGrade[1])).toBe(true);
  });

  it("usually puts out a bun that makes another word with a right one", () => {
    const w = word("花火");
    const others = Object.values(wordsByGrade)
      .flat()
      .filter((x) => x !== w && [...x.word].some((k) => w.word.includes(k)))
      .flatMap((x) => [...x.word])
      .filter((k) => !w.word.includes(k));
    const rng = seeded(7);
    const withPartner = Array.from({ length: 20 }, () => makeTray(w, 1, rng)).filter((t) => t.some((k) => others.includes(k)));
    expect(withPartner).toHaveLength(20);
  });
});

describe("baking", () => {
  const w = word("花火");

  it("bakes the word from its buns in order", () => {
    expect(bakeResult(w, ["花", "火"])).toEqual({ kind: "right" });
  });

  it("says when the right buns are the wrong way round", () => {
    expect(bakeResult(word("学校"), ["校", "学"])).toEqual({ kind: "swapped" });
  });

  it("names another listed word, saying if the buns were only swapped", () => {
    expect(bakeResult(w, ["火", "花"])).toEqual({ kind: "other", word: word("火花"), swapped: true });
    expect(bakeResult(w, ["火", "山"])).toEqual({ kind: "other", word: word("火山"), swapped: false });
  });

  it("says anything else isn't the word", () => {
    expect(bakeResult(w, ["花", "山"])).toEqual({ kind: "wrong" });
  });
});
