import { randomInt, type Rng } from "../../rng";
import { strings } from "../../text/strings";
import type { RoomKind } from "../types";

export interface SubtractionOptions {
  /** The highest school grade selected: it sets how big the numbers get. */
  grade: number;
}

/** The minus sign shown on the squares. */
const MINUS = "−";

interface Level {
  /** The answers asked for, from least to most. */
  least: number;
  most: number;
  /** How much is taken away, from fewest to most. */
  fewestTaken: number;
  mostTaken: number;
  /** The biggest number taken away from. */
  largest: number;
}

/** Grade 1 takes a single digit away from a number up to 18 (13−5 = 8). */
const GRADE_1: Level = { least: 1, most: 9, fewestTaken: 1, mostTaken: 9, largest: 18 };
/** Grade 2 and up also take two-digit numbers away (34−16 = 18). */
const GRADE_2: Level = { least: 10, most: 20, fewestTaken: 3, mostTaken: 29, largest: 49 };

const difference = (c: string) => {
  const [a, b] = c.split(MINUS);
  return +a - +b;
};

/** A subtraction that makes v, such as "13−5" for 8. */
const differenceMaking = (rng: Rng, v: number, level: Level) => {
  const b = randomInt(rng, level.fewestTaken, Math.min(level.mostTaken, level.largest - v));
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
        do v = randomInt(r, t - 3, t + 3);
        while (v === t || v < 0);
        return differenceMaking(r, v, level);
      },
    };
  },
};
