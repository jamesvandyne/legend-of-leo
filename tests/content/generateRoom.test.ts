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
  { kind: sums, options: undefined },
  { kind: subtraction, options: { grade: 1 } },
  { kind: subtraction, options: { grade: 2 } },
  { kind: division, options: undefined },
  { kind: math, options: { grades: [1] } },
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
  it("asks all 18 math questions before any comes round again", () => {
    const math = oneOf("math", [multiples, sums]);
    const rng = seeded(11);
    let asked: string[] = [];
    const keys: string[] = [];
    for (let i = 0; i < 18; i++) {
      const { key } = generateRoom(math, undefined, rng, 30, CORRECT, asked);
      keys.push(key);
      asked = remember(asked, key);
    }
    expect(new Set(keys).size).toBe(18);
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
    const math = oneOf("math", [multiples, sums]);
    const rng = seeded(6);
    const keys = new Set(Array.from({ length: 50 }, () => generateRoom(math, undefined, rng, 30, CORRECT).key[0]));
    expect(keys).toEqual(new Set(["x", "+"]));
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

describe("sums", () => {
  it("accepts sums that make the target and rejects the rest", () => {
    const room = generateRoom(sums, undefined, seeded(8), 30, CORRECT);
    const t = +room.key.slice(1);
    expect(room.isCorrect(`1+${t - 1}`)).toBe(true);
    expect(room.isCorrect(`1+${t}`)).toBe(false);
    expect(toPlain(room.explainWrong(`1+${t}`).en)).toContain(`= ${t + 1}`);
    expect(room.describe(`1+${t}`)).toBe(`= ${t + 1}`);
  });
});

describe("subtraction", () => {
  it("accepts subtractions that make the target and rejects the rest", () => {
    const room = generateRoom(subtraction, { grade: 1 }, seeded(9), 30, CORRECT);
    const t = +room.key.slice(1);
    expect(room.isCorrect(`${t + 4}−4`)).toBe(true);
    expect(room.isCorrect(`${t + 5}−4`)).toBe(false);
    expect(toPlain(room.explainWrong(`${t + 5}−4`).en)).toContain(`= ${t + 1}`);
    expect(room.describe(`${t + 5}−4`)).toBe(`= ${t + 1}`);
  });

  it("takes a single digit from at most 18 in grade 1", () => {
    const rng = seeded(10);
    for (let i = 0; i < 200; i++) {
      for (const cell of generateRoom(subtraction, { grade: 1 }, rng, 30, CORRECT).cells) {
        const [a, b] = cell.split("−").map(Number);
        expect(a).toBeLessThanOrEqual(18);
        expect(b).toBeGreaterThanOrEqual(1);
        expect(b).toBeLessThanOrEqual(9);
        expect(a - b).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("asks for answers from 10 to 20 in grade 2 and up", () => {
    const rng = seeded(13);
    for (let i = 0; i < 200; i++) {
      const t = +generateRoom(subtraction, { grade: 4 }, rng, 30, CORRECT).key.slice(1);
      expect(t).toBeGreaterThanOrEqual(10);
      expect(t).toBeLessThanOrEqual(20);
    }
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

  it("adds multiples in grade 2 and division in grade 3", () => {
    expect(kindsAsked([2])).toEqual(new Set(["+", "-", "x"]));
    expect(kindsAsked([3])).toEqual(new Set(["+", "-", "x", "/"]));
  });

  it("follows the highest selected grade", () => {
    expect(kindsAsked([1, 3])).toEqual(kindsAsked([3]));
  });

  it("asks all 19 grade 1 questions before any comes round again", () => {
    const rng = seeded(17);
    let asked: string[] = [];
    for (let i = 0; i < 19; i++) asked = remember(asked, generateRoom(math, { grades: [1] }, rng, 30, CORRECT, asked).key);
    expect(asked).toHaveLength(19);
  });
});
