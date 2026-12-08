import { randomInt, type Rng } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

export interface SubtractionOptions {
  /** The highest school grade selected: it sets how big the numbers get. */
  grade: number;
}

/** The minus sign shown on the squares. */
const MINUS = "−";

/** A single digit is always taken away, from 1 to this. */
const MOST_TAKEN = 9;

interface Level {
  /** The answers asked for, from least to most. Wrong answers stay in this
   *  range too, so every square is a subtraction taught by then. */
  least: number;
  most: number;
  /** The smallest and biggest numbers taken away from. */
  smallest: number;
  largest: number;
}

/** Grade 1 takes away from a number up to 10 (8−3 = 5). */
const GRADE_1: Level = { least: 1, most: 6, smallest: 2, largest: 10 };
/** Grade 2 and up borrow: a single digit taken from 11 to 18, leaving a
 *  single digit (13−5 = 8). */
const GRADE_2: Level = { least: 3, most: 9, smallest: 11, largest: 18 };

const difference = (c: string) => {
  const [a, b] = c.split(MINUS);
  return +a - +b;
};

/** A subtraction that makes v, such as "13−5" for 8. */
const differenceMaking = (rng: Rng, v: number, level: Level) => {
  const b = randomInt(rng, Math.max(1, level.smallest - v), Math.min(MOST_TAKEN, level.largest - v));
  return v + b + MINUS + b;
};

/** Munch every subtraction that makes t. */
export const subtraction: RoomKind<SubtractionOptions> = {
  id: "subtraction",
  question({ grade }, rng) {
    const level = grade >= 2 ? GRADE_2 : GRADE_1;
    const t = randomInt(rng, level.least, level.most);
    return {
      key: "-" + t,
      rule: strings.subtractionRule(t),
      isCorrect: (c) => difference(c) === t,
      explainWrong: (c) => strings.wrongDifference(c, difference(c), t),
      describe: (c) => `= ${difference(c)}`,
      correctAnswer: (r) => differenceMaking(r, t, level),
      wrongAnswer: (r) => {
        let v;
        do v = randomInt(r, Math.max(level.least, t - 3), Math.min(level.most, t + 3));
        while (v === t);
        return differenceMaking(r, v, level);
      },
    };
  },
};
