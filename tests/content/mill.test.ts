import { describe, expect, it } from "vitest";
import { fact, KIND_TEXT, sacksFor, wheelsFor, wrongSack, type Wheel } from "../../src/content/mill";
import { inline, toPlain } from "../../src/text";

const ids = (grades: number[]) => wheelsFor(grades).map((w) => w.id);
const all = wheelsFor([6]);
const wheel = (id: string) => all.find((w) => w.id === id)!;
const paddles = (w: Wheel) => Array.from({ length: w.paddles }, (_, i) => i + 1);
/** Every fact of every wheel. */
const facts = all.flatMap((w) => paddles(w).map((n) => [`${w.id} at ${n}`, w, n] as const));
/** What an arithmetic string such as "6 × 7" comes to. */
const value = (s: string) => {
  const [a, sign, b] = s.split(" ");
  return sign === "+" ? +a + +b : sign === "×" ? +a * +b : +a / +b;
};

describe("wheelsFor", () => {
  it.each([[1, 6], [2, 14], [3, 14], [4, 22], [5, 22], [6, 22]])("grade %i has %i wheels", (grade, count) => {
    expect(wheelsFor([grade])).toHaveLength(count);
  });

  it("goes up to the highest grade selected, newest kind first", () => {
    const sums = ["+5", "+6", "+7", "+8", "+9", "+10"];
    const times = ["x2", "x3", "x4", "x5", "x6", "x7", "x8", "x9"];
    const division = ["/2", "/3", "/4", "/5", "/6", "/7", "/8", "/9"];
    expect(ids([1])).toEqual(sums);
    expect(ids([1, 3])).toEqual([...times, ...sums]);
    expect(ids([4, 1])).toEqual([...division, ...times, ...sums]);
  });

  it("has nine paddles for a table, and one fewer than the total for a sum", () => {
    expect(wheelsFor([1]).map((w) => w.paddles)).toEqual([4, 5, 6, 7, 8, 9]);
    expect(all.filter((w) => w.kind !== "sums").every((w) => w.paddles === 9)).toBe(true);
  });
});

describe("fact", () => {
  it("asks for the total's other part, the product or the quotient", () => {
    expect(fact(wheel("+8"), 3)).toMatchObject({ question: "3 + ? = 8", answer: 5, ask: "3 + 5", makes: "= 8", part: "3+" });
    expect(fact(wheel("x6"), 7)).toMatchObject({ question: "6 × 7 = ?", answer: 42, ask: "6 × 7", makes: "= 42", part: "×7" });
    expect(fact(wheel("/6"), 7)).toMatchObject({ question: "42 ÷ 6 = ?", answer: 7, ask: "42 ÷ 6", makes: "= 7", part: "42÷" });
  });

  it.each(facts)("%s is true, and within what is taught", (_, w, n) => {
    const f = fact(w, n);
    expect(`= ${value(f.ask)}`).toBe(f.makes);
    expect(f.question.replace("?", String(f.answer))).toBe(`${f.ask} ${f.makes}`);
    expect(Number.isInteger(f.answer) && f.answer > 0).toBe(true);
    if (w.kind === "sums") expect(value(f.ask)).toBeLessThanOrEqual(10);
    if (w.kind === "division") expect(f.answer).toBeLessThanOrEqual(9);
  });

  it("gives every paddle of a wheel its own question and part", () => {
    for (const w of all) {
      expect(new Set(paddles(w).map((n) => fact(w, n).question)).size).toBe(w.paddles);
      expect(new Set(paddles(w).map((n) => fact(w, n).part)).size).toBe(w.paddles);
    }
  });
});

describe("the grain picture", () => {
  it("is rows of the first number for times: six sevens are seven rows of six", () => {
    expect(fact(wheel("x6"), 7).grain).toEqual({ kind: "rows", groups: 7, each: 6 });
  });

  it("is grains and empty spaces for a sum, and rings of the divisor for division", () => {
    expect(fact(wheel("+8"), 3).grain).toEqual({ kind: "spaces", full: 3, empty: 5 });
    expect(fact(wheel("/6"), 7).grain).toEqual({ kind: "rings", groups: 7, each: 6 });
  });

  it.each(facts)("%s shows its question's numbers", (_, w, n) => {
    const { ask, answer, grain } = fact(w, n);
    const [a, , b] = ask.split(" ").map(Number);
    if (grain.kind === "spaces") expect(grain).toMatchObject({ full: a, empty: answer });
    if (grain.kind === "rows") expect([grain.each, grain.groups]).toEqual([a, b]);
    if (grain.kind === "rings") expect([grain.each * grain.groups, grain.each, grain.groups]).toEqual([a, b, answer]);
  });

  it("never says the answer in its caption", () => {
    for (const [, w, n] of facts) {
      const { answer, caption } = fact(w, n);
      const numbers = toPlain(caption.en).match(/\d+/g)!.map(Number);
      // 4 ÷ 2 = 2 and the like have the answer in the question itself.
      const asked = fact(w, n).question.match(/\d+/g)!.map(Number);
      if (!asked.includes(answer)) expect(numbers).not.toContain(answer);
    }
  });
});

describe("sacksFor", () => {
  it.each(facts)("%s has four different sacks, one of them right", (_, w, n) => {
    const answers = paddles(w).map((i) => fact(w, i).answer);
    for (let i = 0; i < 25; i++) {
      const sacks = sacksFor(w, n, Math.random);
      expect(new Set(sacks).size).toBe(4);
      expect(sacks.filter((s) => s === fact(w, n).answer)).toHaveLength(1);
      // Wrong ones come from the same wheel's facts.
      expect(sacks.every((s) => answers.includes(s))).toBe(true);
    }
  });

  it("takes the wrong ones from the nearest facts", () => {
    const sorted = (id: string, n: number) => [...sacksFor(wheel(id), n, Math.random)].sort((a, b) => a - b);
    expect(sorted("x6", 7)).toEqual([30, 36, 42, 48]);
    expect(sorted("x6", 1)).toEqual([6, 12, 18, 24]);
    expect(sorted("x6", 9)).toEqual([36, 42, 48, 54]);
    expect(sorted("/6", 7)).toEqual([5, 6, 7, 8]);
    expect(sorted("+5", 1)).toEqual([1, 2, 3, 4]);
    expect(sorted("+10", 3)).toEqual([6, 7, 8, 9]);
  });

  it("puts the right one in any of the four places", () => {
    const places = new Set(Array.from({ length: 200 }, () => sacksFor(wheel("x6"), 7, Math.random).indexOf(42)));
    expect([...places].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe("wrongSack", () => {
  const said = (id: string, n: number, sack: number) => toPlain(wrongSack(wheel(id), n, sack).en);

  it("says what a wrong sack really is", () => {
    expect(said("x6", 7, 48)).toBe("48 is 6 × 8. Try again!");
    expect(said("+8", 3, 4)).toBe("3 + 4 is 7. Try again!");
    expect(said("/6", 7, 8)).toBe("6 × 8 is 48, not 42. Try again!");
  });
});

describe("a wheel's name", () => {
  it("is in English and Japanese for every kind", () => {
    expect(inline(KIND_TEXT.times.name(6))).toBe("6 times / 6のだん");
    expect(inline(KIND_TEXT.sums.name(8))).toBe("Making 8 / 8を<ruby>作<rt>つく</rt></ruby>る");
    expect(inline(KIND_TEXT.division.name(6))).toBe("Divide by 6 / 6で<ruby>割<rt>わ</rt></ruby>る");
  });
});
