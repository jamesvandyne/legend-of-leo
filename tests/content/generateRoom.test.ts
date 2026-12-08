import { describe, expect, it } from "vitest";
import {
  generateRoom,
  remember,
  division,
  kanjiReading,
  math,
  multiples,
  oneOf,
  subtraction,
  sums,
  times,
  type RoomKind,
} from "../../src/content";
import { timesTableText } from "../../src/content/kinds/multiples";
import type { Rng } from "../../src/rng";
import { text, toPlain } from "../../src/text";

/** Correct squares in each generated room. */
const CORRECT = 8;

/** A repeatable Rng (mulberry32), so failures can be reproduced. */
function seeded(seed: number): Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each kind with the options to test it with.
const kinds: { kind: RoomKind<any>; options: unknown }[] = [
  { kind: kanjiReading, options: { grades: [1] } },
  { kind: multiples, options: undefined },
  { kind: sums, options: { grade: 1 } },
  { kind: sums, options: { grade: 2 } },
  { kind: subtraction, options: { grade: 1 } },
  { kind: subtraction, options: { grade: 2 } },
  { kind: times, options: undefined },
  { kind: division, options: undefined },
  { kind: math, options: { grades: [1] } },
  { kind: math, options: { grades: [2] } },
  { kind: math, options: { grades: [3] } },
  { kind: math, options: { grades: [1, 6] } },
];

describe.each(kinds)("$kind.id rooms", ({ kind, options }) => {
  it("have 30 squares with exactly 8 correct answers, many times over", () => {
    const rng = seeded(1);
    for (let i = 0; i < 200; i++) {
      const room = generateRoom(kind, options, rng, 30, CORRECT);
      expect(room.cells).toHaveLength(30);
      expect(room.cells.filter(room.isCorrect)).toHaveLength(CORRECT);
    }
  });

  it("explain every wrong answer", () => {
    const room = generateRoom(kind, options, seeded(2), 30, CORRECT);
    const wrong = room.cells.find((c) => !room.isCorrect(c))!;
    expect(toPlain(room.explainWrong(wrong).en)).toContain(wrong);
    expect(toPlain(room.explainWrong(wrong).ja)).toContain(wrong);
  });

  it("never repeat the previous room's question", () => {
    const rng = seeded(3);
    let asked: string[] = [];
    for (let i = 0; i < 100; i++) {
      const room = generateRoom(kind, options, rng, 30, CORRECT, asked);
      expect(room.key).not.toBe(asked.at(-1));
      asked = remember(asked, room.key);
    }
  });
});

describe("asking every question before repeating one", () => {
  it("asks all 13 math questions before any comes round again", () => {
    const math = oneOf("math", [multiples, times]);
    const rng = seeded(11);
    let asked: string[] = [];
    const keys: string[] = [];
    for (let i = 0; i < 13; i++) {
      const { key } = generateRoom(math, undefined, rng, 30, CORRECT, asked);
      keys.push(key);
      asked = remember(asked, key);
    }
    expect(new Set(keys).size).toBe(13);
    const next = generateRoom(math, undefined, rng, 30, CORRECT, asked).key;
    expect(next).not.toBe(asked.at(-1));
    expect(remember(asked, next)).toEqual([next]);
  });

  it("never repeats a kanji reading while new ones are left", () => {
    const rng = seeded(12);
    let asked: string[] = [];
    for (let i = 0; i < 20; i++) {
      const { key } = generateRoom(kanjiReading, { grades: [1] }, rng, 30, CORRECT, asked);
      expect(asked).not.toContain(key);
      asked = remember(asked, key);
    }
  });

  it("remembers each new question and starts over when one comes round", () => {
    expect(remember([], "x3")).toEqual(["x3"]);
    expect(remember(["x3"], "+7")).toEqual(["x3", "+7"]);
    expect(remember(["x3", "+7"], "x3")).toEqual(["x3"]);
  });
});

describe("generateRoom", () => {
  const leaky: RoomKind = {
    id: "leaky",
    question: () => ({
      key: "even",
      rule: { en: text`Munch even numbers`, ja: text`ぐうすうを食{た}べよう` },
      isCorrect: (c) => +c % 2 === 0,
      explainWrong: (c) => ({ en: text`${c} is odd`, ja: text`${c}はきすう` }),
      describe: (c) => c,
      correctAnswer: () => "2",
      wrongAnswer: (r) => (r() < 0.5 ? "4" : "3"), // sometimes wrongly correct
    }),
  };

  it("redraws wrong answers that are also correct", () => {
    const room = generateRoom(leaky, undefined, seeded(4), 30, CORRECT);
    expect(room.cells.filter((c) => c === "4")).toHaveLength(0);
    expect(room.cells.filter((c) => c === "3")).toHaveLength(30 - CORRECT);
  });

  it("refuses a kind that cannot make a wrong answer", () => {
    const broken: RoomKind = {
      ...leaky,
      question: (o, r) => ({ ...leaky.question(o, r), wrongAnswer: () => "4" }),
    };
    expect(() => generateRoom(broken, undefined, seeded(5), 30, CORRECT)).toThrow(/leaky "even"/);
  });

  it("can mix kinds", () => {
    const math = oneOf("math", [multiples, times]);
    const rng = seeded(6);
    const keys = new Set(Array.from({ length: 50 }, () => generateRoom(math, undefined, rng, 30, CORRECT).key[0]));
    expect(keys).toEqual(new Set(["x", "*"]));
  });
});

describe("multiples", () => {
  it("accepts multiples and rejects the rest", () => {
    const room = generateRoom(multiples, undefined, seeded(7), 30, CORRECT);
    const n = +room.key.slice(1);
    expect(room.isCorrect(String(n * 7))).toBe(true);
    expect(room.isCorrect(String(n * 7 + 1))).toBe(false);
    expect(room.describe(String(n * 7))).toBe(`= ${n} × 7`);
  });

  it("describes a number by where it sits in the times table", () => {
    expect(timesTableText(12, 3)).toBe("= 3 × 4");
    expect(timesTableText(14, 3)).toBe("3 × 4 = 12, 3 × 5 = 15");
    expect(timesTableText(2, 3)).toBe("3 × 1 = 3");
  });
});

describe("kanji readings", () => {
  it("describe a correct kanji by the reading asked, and a wrong one by its own readings", () => {
    const room = generateRoom(kanjiReading, { grades: [1] }, seeded(16), 30, CORRECT);
    const right = room.cells.find((c) => room.isCorrect(c))!;
    const wrong = room.cells.find((c) => !room.isCorrect(c))!;
    expect(room.describe(right)).toBe(room.key);
    const readings = room.describe(wrong).replace("…", "").split("・");
    expect(readings.length).toBeGreaterThan(0);
    expect(readings).not.toContain(room.key);
  });
});

/** The numbers on a square, such as [13, 5] for "13−5". */
const numbers = (cell: string, sign: string) => cell.split(sign).map(Number);

/** Every square of many rooms of this kind. */
function squares<O>(kind: RoomKind<O>, options: O, seed: number): string[] {
  const rng = seeded(seed);
  return Array.from({ length: 200 }, () => generateRoom(kind, options, rng, 30, CORRECT).cells).flat();
}

describe("sums", () => {
  it("accepts sums that make the target and rejects the rest", () => {
    const room = generateRoom(sums, { grade: 1 }, seeded(8), 30, CORRECT);
    const t = +room.key.slice(1);
    expect(room.isCorrect(`1+${t - 1}`)).toBe(true);
    expect(room.isCorrect(`1+${t}`)).toBe(false);
    expect(toPlain(room.explainWrong(`1+${t}`).en)).toContain(`= ${t + 1}`);
    expect(room.describe(`1+${t}`)).toBe(`= ${t + 1}`);
  });

  it("makes 5 to 10 in grade 1, wrong answers too", () => {
    const totals = new Set<number>();
    for (const cell of squares(sums, { grade: 1 }, 18)) {
      const [a, b] = numbers(cell, "+");
      expect(Math.min(a, b)).toBeGreaterThanOrEqual(1);
      totals.add(a + b);
    }
    expect(totals).toEqual(new Set([5, 6, 7, 8, 9, 10]));
  });

  it("carries with two single digits making 11 to 15 in grade 2 and up, wrong answers too", () => {
    for (const grade of [2, 6]) {
      const totals = new Set<number>();
      for (const cell of squares(sums, { grade }, 19)) {
        const [a, b] = numbers(cell, "+");
        for (const n of [a, b]) {
          expect(n).toBeGreaterThanOrEqual(1);
          expect(n).toBeLessThanOrEqual(9);
        }
        totals.add(a + b);
      }
      expect(totals).toEqual(new Set([11, 12, 13, 14, 15]));
    }
  });
});

describe("subtraction", () => {
  it("accepts subtractions that make the target and rejects the rest", () => {
    const room = generateRoom(subtraction, { grade: 1 }, seeded(9), 30, CORRECT);
    const t = +room.key.slice(1);
    expect(room.isCorrect(`${t + 4}−4`)).toBe(true);
    expect(room.isCorrect(`${t + 3}−4`)).toBe(false);
    expect(toPlain(room.explainWrong(`${t + 3}−4`).en)).toContain(`= ${t - 1}`);
    expect(room.describe(`${t + 3}−4`)).toBe(`= ${t - 1}`);
  });

  it("takes away from at most 10, leaving 1 to 6, in grade 1, wrong answers too", () => {
    const answers = new Set<number>();
    for (const cell of squares(subtraction, { grade: 1 }, 10)) {
      const [a, b] = numbers(cell, "−");
      expect(a).toBeLessThanOrEqual(10);
      expect(b).toBeGreaterThanOrEqual(1);
      answers.add(a - b);
    }
    expect(answers).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });

  it("borrows a single digit from 11 to 18, leaving 3 to 9, in grade 2 and up, wrong answers too", () => {
    for (const grade of [2, 6]) {
      const answers = new Set<number>();
      for (const cell of squares(subtraction, { grade }, 13)) {
        const [a, b] = numbers(cell, "−");
        expect(a).toBeGreaterThanOrEqual(11);
        expect(a).toBeLessThanOrEqual(18);
        expect(b).toBeGreaterThanOrEqual(1);
        expect(b).toBeLessThanOrEqual(9);
        expect(b).toBeGreaterThan(a - 10); // the ones digit is too small: a borrow
        answers.add(a - b);
      }
      expect(answers).toEqual(new Set([3, 4, 5, 6, 7, 8, 9]));
    }
  });
});

describe("times", () => {
  it("accepts facts that make the target and rejects the rest", () => {
    const room = generateRoom(times, undefined, seeded(20), 30, CORRECT);
    const t = +room.key.slice(1);
    expect(room.isCorrect(`2×${t / 2}`)).toBe(true);
    expect(room.isCorrect("3×7")).toBe(false);
    expect(toPlain(room.explainWrong("3×7").en)).toContain("= 21");
    expect(toPlain(room.explainWrong("3×7").ja)).toContain("3×7は 21");
    expect(room.describe("3×7")).toBe("= 21");
  });

  it("asks for 12, 16, 18, 24 and 36", () => {
    const rng = seeded(21);
    const keys = new Set(Array.from({ length: 100 }, () => generateRoom(times, undefined, rng, 30, CORRECT).key));
    expect(keys).toEqual(new Set(["*12", "*16", "*18", "*24", "*36"]));
  });

  it("shows only facts from the times tables of 2 to 9", () => {
    for (const cell of squares(times, undefined, 22)) {
      expect(cell).toMatch(/^[2-9]×[2-9]$/);
    }
  });

  it("shows every fact that makes 24", () => {
    const rng = seeded(23);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const room = generateRoom(times, undefined, rng, 30, CORRECT);
      if (room.key === "*24") room.cells.filter(room.isCorrect).forEach((c) => seen.add(c));
    }
    expect(seen).toEqual(new Set(["3×8", "4×6", "6×4", "8×3"]));
  });
});

describe("division", () => {
  it("accepts divisions that make the target and rejects the rest", () => {
    const room = generateRoom(division, undefined, seeded(14), 30, CORRECT);
    const t = +room.key.slice(1);
    expect(room.isCorrect(`${t * 6}÷6`)).toBe(true);
    expect(room.isCorrect(`${(t + 1) * 6}÷6`)).toBe(false);
    expect(toPlain(room.explainWrong(`${(t + 1) * 6}÷6`).en)).toContain(`= ${t + 1}`);
    expect(room.describe(`${(t + 1) * 6}÷6`)).toBe(`= ${t + 1}`);
  });

  it("stays within the times tables, with nothing left over", () => {
    const rng = seeded(15);
    for (let i = 0; i < 200; i++) {
      for (const cell of generateRoom(division, undefined, rng, 30, CORRECT).cells) {
        const [a, b] = cell.split("÷").map(Number);
        expect(b).toBeGreaterThanOrEqual(2);
        expect(b).toBeLessThanOrEqual(9);
        expect(a % b).toBe(0);
        expect(a / b).toBeLessThanOrEqual(9);
      }
    }
  });
});

describe("math", () => {
  /** The kinds of question asked over many rooms for these grades. */
  function kindsAsked(grades: number[]): Set<string> {
    const rng = seeded(16);
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(generateRoom(math, { grades }, rng, 30, CORRECT).key[0]);
    return seen;
  }

  it("asks only sums and subtraction in grade 1", () => {
    expect(kindsAsked([1])).toEqual(new Set(["+", "-"]));
  });

  it("adds multiples in grade 2, making a product in grade 3 and division in grade 4", () => {
    expect(kindsAsked([2])).toEqual(new Set(["+", "-", "x"]));
    expect(kindsAsked([3])).toEqual(new Set(["+", "-", "x", "*"]));
    expect(kindsAsked([4])).toEqual(new Set(["+", "-", "x", "*", "/"]));
    expect(kindsAsked([6])).toEqual(kindsAsked([4]));
  });

  it("follows the highest selected grade", () => {
    expect(kindsAsked([1, 3])).toEqual(kindsAsked([3]));
  });

  it.each([
    [1, 12],
    [2, 20],
    [3, 25],
    [4, 33],
    [6, 33],
  ])("asks all grade %i questions (%i) before any comes round again", (grade, count) => {
    const rng = seeded(17);
    let asked: string[] = [];
    for (let i = 0; i < count; i++) {
      asked = remember(asked, generateRoom(math, { grades: [grade] }, rng, 30, CORRECT, asked).key);
    }
    expect(asked).toHaveLength(count);
    const next = generateRoom(math, { grades: [grade] }, rng, 30, CORRECT, asked).key;
    expect(asked).toContain(next);
  });
});
