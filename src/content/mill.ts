// The Number Mill's wheels: each stands for one set of facts, such as the 6
// times table, with a paddle for every fact. A question has four sacks of
// grain to pick from, and a picture in grains for working it out.

import { shuffle, type Rng } from "../rng";
import type { Bilingual } from "../text";
import { strings } from "../text/strings";
import { TAUGHT_FROM } from "./kinds/math";
import { GRADE_1 } from "./kinds/sums";

export type WheelKind = "sums" | "times" | "division";

export interface Wheel {
  /** How the wheel is saved: "+8", "x6" or "/6". */
  id: string;
  kind: WheelKind;
  /** The total to make, the times table, or the number divided by. */
  of: number;
  /** One for each fact, numbered from 1. */
  paddles: number;
}

/** A question as a picture to count: rows of grains for a multiplication,
 *  grains and empty spaces for a sum, rings of grains for a division. */
export type Grain =
  | { kind: "rows" | "rings"; groups: number; each: number }
  | { kind: "spaces"; full: number; empty: number };

export interface Fact {
  /** The question, such as "6 × 7 = ?" or "3 + ? = 8". */
  question: string;
  answer: number;
  /** The fact in two halves: "6 × 7" and "= 42". */
  ask: string;
  makes: string;
  /** The part that is different on each paddle: "×7", "3+" or "42÷". Its sign
   *  tells it from an answer. */
  part: string;
  grain: Grain;
  /** What the picture shows, without giving the answer. */
  caption: Bilingual;
}

/** The tables the wheels cover, as in the math rooms. */
const TABLES = [2, 3, 4, 5, 6, 7, 8, 9];
const TOTALS = Array.from({ length: GRADE_1.most - GRADE_1.least + 1 }, (_, i) => GRADE_1.least + i);
const SACKS = 4;

interface Kind {
  /** The grade it is taught from, like the math rooms. */
  from: number;
  sign: string;
  numbers: readonly number[];
  paddles(of: number): number;
  fact(of: number, n: number): Fact;
  /** What a wrong sack really is. `n` is the paddle asked, `meant` the one the sack belongs to. */
  wrongSack(of: number, n: number, meant: number): Bilingual;
}

const KINDS: Record<WheelKind, Kind> = {
  sums: {
    from: TAUGHT_FROM.sums,
    sign: "+",
    numbers: TOTALS,
    paddles: (total) => total - 1,
    fact: (total, n) => ({
      question: `${n} + ? = ${total}`,
      answer: total - n,
      ask: `${n} + ${total - n}`,
      makes: `= ${total}`,
      part: `${n}+`,
      grain: { kind: "spaces", full: n, empty: total - n },
      caption: strings.grainSpaces(n, total),
    }),
    wrongSack: (total, n, meant) => strings.missedSum(`${n} + ${total - meant}`, n + total - meant),
  },
  times: {
    // The times tables come with the multiples rooms. The rooms called
    // "times", which ask what makes a product, are taught later.
    from: TAUGHT_FROM.multiples,
    sign: "x",
    numbers: TABLES,
    paddles: () => 9,
    fact: (table, n) => ({
      question: `${table} × ${n} = ?`,
      answer: table * n,
      ask: `${table} × ${n}`,
      makes: `= ${table * n}`,
      part: `×${n}`,
      grain: { kind: "rows", groups: n, each: table },
      caption: strings.grainRows(n, table),
    }),
    wrongSack: (table, _n, meant) => strings.missedTimes(`${table} × ${meant}`, table * meant),
  },
  division: {
    from: TAUGHT_FROM.division,
    sign: "/",
    numbers: TABLES,
    paddles: () => 9,
    fact: (by, n) => ({
      question: `${by * n} ÷ ${by} = ?`,
      answer: n,
      ask: `${by * n} ÷ ${by}`,
      makes: `= ${n}`,
      part: `${by * n}÷`,
      grain: { kind: "rings", groups: n, each: by },
      caption: strings.grainRings(by * n, by),
    }),
    wrongSack: (by, n, meant) => strings.missedDivision(`${by} × ${meant}`, by * meant, by * n),
  },
};

/** The words for each kind: its heading, its wheels' names, and its seal. */
export const KIND_TEXT: Record<WheelKind, { heading: Bilingual; name(of: number): Bilingual; seal: Bilingual }> = {
  sums: { heading: strings.sumWheels, name: strings.sumWheel, seal: strings.sumSeal },
  times: { heading: strings.timesWheels, name: strings.timesWheel, seal: strings.timesSeal },
  division: { heading: strings.divisionWheels, name: strings.divisionWheel, seal: strings.divisionSeal },
};

/** The kinds in the order the mill shows them: the newest taught first. */
export const WHEEL_KINDS = (Object.keys(KINDS) as WheelKind[]).sort((a, b) => KINDS[b].from - KINDS[a].from);

/** The wheels taught up to the highest of these grades, in page order. */
export function wheelsFor(grades: readonly number[]): Wheel[] {
  const grade = Math.max(...grades);
  return WHEEL_KINDS.filter((kind) => KINDS[kind].from <= grade).flatMap((kind) =>
    KINDS[kind].numbers.map((of) => ({ id: KINDS[kind].sign + of, kind, of, paddles: KINDS[kind].paddles(of) })),
  );
}

/** The fact on a wheel's paddle `n`, from 1. */
export function fact(wheel: Wheel, n: number): Fact {
  return KINDS[wheel.kind].fact(wheel.of, n);
}

/** A wheel's paddle numbers, from 1. */
export function paddleNumbers(wheel: Wheel): number[] {
  return Array.from({ length: wheel.paddles }, (_, i) => i + 1);
}

/** The numbers on the four sacks for paddle `n`, in random order: its answer
 *  and those of the three nearest paddles. */
export function sacksFor(wheel: Wheel, n: number, rng: Rng): number[] {
  const nearest = paddleNumbers(wheel).sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || a - b);
  return shuffle(
    nearest.slice(0, SACKS).map((i) => fact(wheel, i).answer),
    rng,
  );
}

/** What to say when a wrong sack is picked for paddle `n`. */
export function wrongSack(wheel: Wheel, n: number, sack: number): Bilingual {
  const meant = paddleNumbers(wheel).find((i) => fact(wheel, i).answer === sack)!;
  return KINDS[wheel.kind].wrongSack(wheel.of, n, meant);
}
